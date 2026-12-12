'use client'
import { commentAdminDelete } from '@/client'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  toast,
} from '@nuvui/react'
import { type MouseEvent, useEffect, useState } from 'react'
import './comment.css'

type DeleteCommentProps = {
  comment: { commentId: string; text: string }
  onDismiss: () => void
}
export const DeleteComment = ({ comment: { commentId, text }, onDismiss }: DeleteCommentProps) => {
  const [open, setOpen] = useState<boolean>(false)
  const [deleting, setDeleting] = useState(false)

  const onYesEvent = async (event: MouseEvent) => {
    // Keep the dialog open until the request has finished.
    event.preventDefault()
    setDeleting(true)
    try {
      await commentAdminDelete({
        path: { id: commentId },
      })
      toast('Comment deleted', {
        description: 'The comment has been removed.',
        intent: 'success',
      })
      onDismiss()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Comment not deleted', {
          description: 'There was a problem deleting the comment. Please try again.',
          intent: 'danger',
        })
      }
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    setOpen(true)
  }, [])

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onDismiss()
      }}
    >
      <AlertDialogContent size="sm">
        <AlertDialogTitle>Delete this comment?</AlertDialogTitle>
        <AlertDialogDescription>
          It will be removed for everyone. This can&apos;t be undone.
        </AlertDialogDescription>
        <blockquote className="comment-quote">
          {text.length > 100 ? `${text.substring(0, 100)}…` : text}
        </blockquote>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction intent="danger" disabled={deleting} onClick={onYesEvent}>
            {deleting ? 'Deleting…' : 'Delete comment'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
