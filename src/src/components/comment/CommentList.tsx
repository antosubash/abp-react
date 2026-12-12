'use client'
import { CommentWithAuthorDto } from '@/client'
import { CustomTable } from '@/components/shared/CustomTable'
import ErrorState from '@/components/shared/ErrorState'
import { Search } from '@/components/shared/Search'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useComments } from '@/lib/hooks/useComments'
import { Permissions } from '@/lib/utils'
import { Avatar, AvatarFallback, Badge } from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { pagedFeatures, type PagedColumnDef } from '@/lib/table'
import { PaginationState, useTable } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { PermissionActions } from '../permission/PermissionActions'
import { AddComment } from './AddComment'
import { CommentEdit } from './CommentEdit'
import './comment.css'
import { DeleteComment } from './DeleteComment'

type CommentActionDialogState = {
  commentId: string
  commentDto: CommentWithAuthorDto
  dialogType: 'edit' | 'delete'
} | null

export const CommentList = () => {
  const queryClient = useQueryClient()

  const [searchStr, setSearchStr] = useState<string>('')
  const [commentActionDialog, setCommentActionDialog] = useState<CommentActionDialogState>(null)
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const { isLoading, data, isError } = useComments(
    pagination.pageIndex,
    pagination.pageSize,
    searchStr || undefined
  )

  const handleActionComplete = () => {
    queryClient.invalidateQueries({ queryKey: [QueryNames.GetComments] })
    setCommentActionDialog(null)
  }

  const columns = useMemo(
    () =>
      getCommentColumns({
        onEdit: (comment) =>
          setCommentActionDialog({
            commentId: comment.id!,
            commentDto: comment,
            dialogType: 'edit',
          }),
        onDelete: (comment) =>
          setCommentActionDialog({
            commentId: comment.id!,
            commentDto: comment,
            dialogType: 'delete',
          }),
      }),
    []
  )

  const table = useTable({
    features: pagedFeatures,
    data: (data as any)?.items ?? [],
    rowCount: (data as any)?.totalCount ?? 0,
    state: { pagination },
    columns,
    onPaginationChange: setPagination,
    manualPagination: true,
  })

  if (isError) {
    return (
      <ErrorState
        title="Comments couldn't be loaded"
        description="Check your connection and permissions, then try again."
      />
    )
  }

  const totalCount: number = (data as any)?.totalCount ?? 0

  return (
    <div className="comment-list stack stack--lg">
      {commentActionDialog && (
        <>
          {commentActionDialog.dialogType === 'edit' && (
            <CommentEdit
              commentId={commentActionDialog.commentId}
              commentDto={commentActionDialog.commentDto}
              onDismiss={handleActionComplete}
            />
          )}
          {commentActionDialog.dialogType === 'delete' && (
            <DeleteComment
              comment={{
                commentId: commentActionDialog.commentId,
                text: commentActionDialog.commentDto.text!,
              }}
              onDismiss={handleActionComplete}
            />
          )}
        </>
      )}
      <AddComment entityType="BlogPost" entityId="all" />
      <div className="stack">
        <div className="comment-list__toolbar">
          <Search
            onUpdate={setSearchStr}
            value={searchStr}
            placeholder="Search comments…"
            label="Search comments"
            className="comment-list__search"
          />
          {!isLoading && (
            <p className="text-sm text-muted" role="status">
              {totalCount} {totalCount === 1 ? 'comment' : 'comments'}
            </p>
          )}
        </div>
        <CustomTable<CommentWithAuthorDto>
          table={table}
          totalCount={totalCount}
          pageSize={pagination.pageSize}
          isLoading={isLoading}
          emptyStateMessage={searchStr ? 'No comments match your search' : 'No comments yet'}
          aria-label="Comments"
        />
      </div>
    </div>
  )
}

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  )
}

// Add this to a separate file: columns.ts
const getCommentColumns = (actions: {
  onEdit: (comment: CommentWithAuthorDto) => void
  onDelete: (comment: CommentWithAuthorDto) => void
}): PagedColumnDef<CommentWithAuthorDto>[] => [
  {
    header: 'Comment Management',
    columns: [
      {
        accessorKey: 'text',
        header: 'Comment',
        cell: (info) => {
          const text = (info.getValue() as string | null) ?? ''
          return (
            <p className="comment-list__text" title={text.length > 100 ? text : undefined}>
              {text.length > 100 ? `${text.substring(0, 100)}…` : text}
            </p>
          )
        },
      },
      {
        accessorKey: 'author.name',
        header: 'Author',
        cell: (info) => {
          const name = info.row.original.author?.name || 'Unknown'
          return (
            <span className="comment-list__author">
              <Avatar size="sm" className="comment-avatar">
                <AvatarFallback aria-hidden="true">{initialsOf(name)}</AvatarFallback>
              </Avatar>
              {name}
            </span>
          )
        },
      },
      {
        accessorKey: 'creationTime',
        header: 'Created',
        cell: (info) => {
          const value = info.getValue() as string | undefined
          if (!value) return <span className="text-muted">—</span>
          const date = new Date(value)
          return (
            <time dateTime={date.toISOString()} className="comment-list__date">
              {date.toLocaleDateString()}
            </time>
          )
        },
      },
      {
        accessorKey: 'isApproved',
        header: 'Status',
        cell: (info) =>
          info.getValue() ? (
            <Badge intent="success" variant="outline">
              Approved
            </Badge>
          ) : (
            <Badge intent="neutral" variant="outline">
              Not approved
            </Badge>
          ),
      },
      {
        accessorKey: 'entityType',
        header: 'On',
        cell: (info) => (
          <span className="comment-list__entity">
            <Badge variant="outline">{(info.getValue() as string | null) ?? 'Unknown'}</Badge>
            <span className="comment-list__entity-id">{info.row.original.entityId}</span>
          </span>
        ),
      },
      {
        accessorKey: 'actions',
        header: 'Actions',
        cell: (info) => (
          <PermissionActions
            actions={[
              {
                icon: 'pencil',
                policy: Permissions.CMSKIT_COMMENTS_UPDATE,
                callback: () => actions.onEdit(info.row.original),
              },
              {
                icon: 'trash',
                policy: Permissions.CMSKIT_COMMENTS_DELETE,
                callback: () => actions.onDelete(info.row.original),
              },
            ]}
          />
        ),
      },
    ],
  },
]
