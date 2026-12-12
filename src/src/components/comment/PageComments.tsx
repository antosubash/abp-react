'use client'

import { commentPublicCreate, CommentWithDetailsDto } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useCurrentUser } from '@/lib/hooks/useCurrentUser'
import { usePublicComments } from '@/lib/hooks/usePublicComments'
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldControl,
  FieldLabel,
  Skeleton,
  Spinner,
  Textarea,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { CloudOff, LogIn, MessageCircle, Reply, Send } from 'lucide-react'
import { type FormEvent, useId, useState } from 'react'
import { AddComment } from './AddComment'
import './comment.css'

export type PageCommentsProps = {
  pageId: string
  pageTitle: string
}

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '?'
  )
}

/** A moment as "3 hours ago", with the exact date and time for machines and on hover. */
function RelativeTime({ value }: { value?: string | null }) {
  if (!value) return <span className="comment__time">Unknown date</span>
  const date = new Date(value)
  return (
    <time className="comment__time" dateTime={date.toISOString()} title={date.toLocaleString()}>
      {formatDistanceToNow(date, { addSuffix: true })}
    </time>
  )
}

function CommentsHeader({
  titleId,
  pageTitle,
  count,
}: {
  titleId: string
  pageTitle?: string
  count?: number
}) {
  return (
    <header className="page-comments__header">
      <span className="page-comments__icon" aria-hidden="true">
        <MessageCircle size={18} />
      </span>
      <div className="page-comments__heading">
        <h2 id={titleId} className="page-comments__title">
          Comments
          {typeof count === 'number' && (
            <Badge intent="primary" variant="outline">
              {count}
              <span className="sr-only"> {count === 1 ? 'comment' : 'comments'}</span>
            </Badge>
          )}
        </h2>
        <p className="text-sm text-muted">
          {pageTitle ? <>Join the discussion on &ldquo;{pageTitle}&rdquo;.</> : 'Join the discussion.'}
        </p>
      </div>
    </header>
  )
}

export const PageComments = ({ pageId, pageTitle }: PageCommentsProps) => {
  const { data: commentsData, isLoading, isError } = usePublicComments('Page', pageId)
  const currentUser = useCurrentUser()
  const isAuthenticated = currentUser?.isAuthenticated || false
  const titleId = useId()

  if (isLoading) {
    return (
      <section className="page-comments" aria-labelledby={titleId} aria-busy="true">
        <CommentsHeader titleId={titleId} pageTitle={pageTitle} />
        <ol className="page-comments__thread" aria-label="Loading comments">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i} className="comment">
              <div className="comment__body">
                <Skeleton shape="circle" className="comment__avatar-skeleton" />
                <div className="comment__main stack stack--sm">
                  <Skeleton shape="text" className="comment__meta-skeleton" />
                  <Skeleton shape="text" />
                  <Skeleton shape="text" className="comment__line-skeleton" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    )
  }

  if (isError) {
    return (
      <section className="page-comments" aria-labelledby={titleId}>
        <CommentsHeader titleId={titleId} pageTitle={pageTitle} />
        <Empty className="page-comments__empty">
          <EmptyMedia>
            <CloudOff size={22} aria-hidden />
          </EmptyMedia>
          <EmptyTitle>Comments unavailable</EmptyTitle>
          <EmptyDescription>
            We&apos;re having trouble loading comments right now. This might be a temporary
            issue.
          </EmptyDescription>
          <EmptyActions>
            <Button intent="secondary" size="sm" onClick={() => window.location.reload()}>
              Try again
            </Button>
          </EmptyActions>
        </Empty>
      </section>
    )
  }

  // Handle both possible response formats - cast to any to work around type issues
  const comments = (commentsData as any)?.items || (Array.isArray(commentsData) ? commentsData : [])

  return (
    <section className="page-comments" aria-labelledby={titleId}>
      <CommentsHeader titleId={titleId} pageTitle={pageTitle} count={comments.length} />

      {isAuthenticated ? (
        <AddComment entityType="Page" entityId={pageId} />
      ) : (
        <Card className="page-comments__signin">
          <CardContent className="page-comments__signin-body">
            <p>
              <strong>Have something to add?</strong>
              <span className="text-sm text-muted"> Sign in to join the conversation.</span>
            </p>
            <Button asChild size="sm">
              <a href="/auth/login">
                <LogIn size={14} aria-hidden />
                Sign in to comment
              </a>
            </Button>
          </CardContent>
        </Card>
      )}

      {comments.length === 0 ? (
        <Empty className="page-comments__empty">
          <EmptyMedia>
            <MessageCircle size={22} aria-hidden />
          </EmptyMedia>
          <EmptyTitle>No comments yet</EmptyTitle>
          <EmptyDescription>Be the first to share your thoughts.</EmptyDescription>
        </Empty>
      ) : (
        <ol className="page-comments__thread">
          {comments.map((comment: CommentWithDetailsDto) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              isAuthenticated={isAuthenticated}
              pageId={pageId}
            />
          ))}
        </ol>
      )}
    </section>
  )
}

type CommentItemProps = {
  comment: CommentWithDetailsDto
  isAuthenticated: boolean
  pageId: string
}

const CommentItem = ({ comment, isAuthenticated, pageId }: CommentItemProps) => {
  const [isReplying, setIsReplying] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [isPosting, setIsPosting] = useState(false)
  const queryClient = useQueryClient()

  const authorName = comment.author?.name || 'Anonymous'

  const handleReply = async () => {
    if (!replyText.trim()) return

    setIsPosting(true)
    try {
      await commentPublicCreate({
        path: { entityType: 'Page', entityId: pageId },
        body: {
          text: replyText,
          repliedCommentId: comment.id,
          idempotencyToken: crypto.randomUUID(),
        },
      })

      toast('Reply posted', {
        description: `Your reply to ${authorName} is up.`,
        intent: 'success',
      })

      queryClient.invalidateQueries({ queryKey: [QueryNames.GetPublicComments, 'Page', pageId] })
      setIsReplying(false)
      setReplyText('')
    } catch (error) {
      toast('Reply not posted', {
        description: 'Failed to post reply. Please try again.',
        intent: 'danger',
      })
    } finally {
      setIsPosting(false)
    }
  }

  const onReplySubmit = (event: FormEvent) => {
    event.preventDefault()
    handleReply()
  }

  return (
    <li className="comment">
      <article className="comment__body">
        <Avatar className="comment-avatar">
          <AvatarFallback aria-hidden="true">{initialsOf(authorName)}</AvatarFallback>
        </Avatar>

        <div className="comment__main">
          <header className="comment__meta">
            <span className="comment__author">{authorName}</span>
            <span className="comment__dot" aria-hidden="true">
              ·
            </span>
            <RelativeTime value={comment.creationTime} />
          </header>

          <p className="comment__text">{comment.text}</p>

          {isAuthenticated && !isReplying && (
            <div className="comment__actions">
              <Button
                intent="ghost"
                size="sm"
                onClick={() => setIsReplying(true)}
              >
                <Reply size={14} aria-hidden />
                Reply
              </Button>
            </div>
          )}

          {isReplying && (
            <form className="comment__reply-form" onSubmit={onReplySubmit}>
              <Field>
                <FieldLabel>Reply to {authorName}</FieldLabel>
                <FieldControl>
                  <Textarea
                    placeholder="Write your reply…"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    autoFocus
                    disabled={isPosting}
                  />
                </FieldControl>
              </Field>
              <div className="comment-composer__footer">
                <p className="comment-composer__count">{replyText.length}/500 characters</p>
                <div className="cluster">
                  <Button
                    intent="ghost"
                    size="sm"
                    disabled={isPosting}
                    onClick={() => {
                      setIsReplying(false)
                      setReplyText('')
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={!replyText.trim() || isPosting}>
                    {isPosting ? (
                      <Spinner size="sm" label="Posting reply" />
                    ) : (
                      <Send size={14} aria-hidden />
                    )}
                    Reply
                  </Button>
                </div>
              </div>
            </form>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <ol className="comment__replies" aria-label={`Replies to ${authorName}`}>
              {comment.replies.map((reply) => {
                const replyAuthor = reply.author?.name || 'Anonymous'
                return (
                  <li key={reply.id} className="comment comment--reply">
                    <article className="comment__body">
                      <Avatar size="sm" className="comment-avatar comment-avatar--reply">
                        <AvatarFallback aria-hidden="true">
                          {replyAuthor.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="comment__main">
                        <header className="comment__meta">
                          <span className="comment__author">{replyAuthor}</span>
                          <span className="comment__dot" aria-hidden="true">
                            ·
                          </span>
                          <RelativeTime value={reply.creationTime} />
                        </header>
                        <p className="comment__text">{reply.text}</p>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </article>
    </li>
  )
}
