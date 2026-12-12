'use client'
import { CreateCommentInput, commentPublicCreate } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useCurrentUser } from '@/lib/hooks/useCurrentUser'
import {
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardContent,
  Field,
  FieldControl,
  FieldLabel,
  Spinner,
  Textarea,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import './comment.css'

export type AddCommentProps = {
  entityType: string
  entityId: string
}

export const AddComment = ({ entityType, entityId }: AddCommentProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const queryClient = useQueryClient()
  const currentUser = useCurrentUser()
  const { handleSubmit, register, reset, watch } = useForm()

  const commentText = watch('text', '')
  const hasText = commentText.trim().length > 0

  const initials =
    ((currentUser?.name?.[0] ?? '') + (currentUser?.surName?.[0] ?? '')).toUpperCase() ||
    (currentUser?.userName?.[0] ?? 'Y').toUpperCase()

  const onSubmit = async (data: any) => {
    if (!hasText) return

    setIsSubmitting(true)
    const comment: CreateCommentInput = {
      text: data.text,
      idempotencyToken: crypto.randomUUID(),
    }

    try {
      const result = await commentPublicCreate({
        path: { entityType, entityId },
        body: comment,
      })
      if (result.error) {
        toast('Comment not posted', {
          description: "Your comment wasn't posted. Please try again.",
          intent: 'danger',
        })
      } else {
        toast('Comment posted', {
          description: 'Thanks for joining the conversation.',
          intent: 'success',
        })
        queryClient.invalidateQueries({
          queryKey: [QueryNames.GetPublicComments, entityType, entityId],
        })
        reset()
        setIsExpanded(false)
      }
    } catch (err: unknown) {
      console.error('Comment creation error:', err)
      let errorMessage = "Your comment wasn't posted."

      if (err instanceof Error) {
        if (err.message.includes('network') || err.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.'
        } else if (err.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.'
        } else if (err.message.includes('unauthorized') || err.message.includes('401')) {
          errorMessage =
            'You need to be logged in to comment. Please refresh the page and try again.'
        } else if (err.message.includes('forbidden') || err.message.includes('403')) {
          errorMessage = 'You do not have permission to comment on this page.'
        } else {
          errorMessage = err.message || errorMessage
        }
      }

      toast('Comment not posted', {
        description: errorMessage,
        intent: 'danger',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    reset()
    setIsExpanded(false)
  }

  const handleFocus = () => {
    setIsExpanded(true)
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="comment-composer__form">
          <Avatar size="sm" className="comment-composer__avatar">
            <AvatarFallback aria-hidden="true">{initials}</AvatarFallback>
          </Avatar>
          <div className="comment-composer__main">
            <Field>
              <FieldLabel>Add a comment</FieldLabel>
              <FieldControl>
                <Textarea
                  {...register('text', { required: true })}
                  placeholder="Share your thoughts…"
                  rows={isExpanded ? 4 : 2}
                  onFocus={handleFocus}
                  disabled={isSubmitting}
                />
              </FieldControl>
            </Field>

            {isExpanded && (
              <div className="comment-composer__footer">
                <p className="comment-composer__count">{commentText.length}/1000 characters</p>
                <div className="cluster">
                  <Button
                    intent="ghost"
                    size="sm"
                    onClick={handleCancel}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={!hasText || isSubmitting}>
                    {isSubmitting ? (
                      <Spinner size="sm" label="Posting comment" />
                    ) : (
                      <Send size={14} aria-hidden />
                    )}
                    {isSubmitting ? 'Posting…' : 'Post comment'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
