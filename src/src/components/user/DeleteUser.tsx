'use client'
import { userDelete } from '@/client'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  Spinner,
  toast,
} from '@nuvui/react'
import { Trash2 } from 'lucide-react'
import { type MouseEvent, useEffect, useState } from 'react'

type DeleteUserProps = {
  user: { userId: string; username: string }
  onDismiss: () => void
}
export const DeleteUser = ({ user: { userId, username }, onDismiss }: DeleteUserProps) => {
  const [open, setOpen] = useState<boolean>(false)
  const [deleting, setDeleting] = useState(false)

  const onYesEvent = async (event: MouseEvent) => {
    // Keep the dialog open until the request is through.
    event.preventDefault()
    setDeleting(true)
    try {
      await userDelete({
        path: { id: userId },
      })
      toast('User deleted', {
        description: `User "${username}" has been deleted successfully.`,
        intent: 'success',
      })
      onDismiss()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast("Couldn't delete the user", {
          description: `There was a problem when deleting the user "${username}". Kindly try again.`,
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
        if (!next && !deleting) onDismiss()
      }}
    >
      <AlertDialogContent size="sm">
        <AlertDialogTitle>Delete {username}?</AlertDialogTitle>
        <AlertDialogDescription>
          This action cannot be undone. The user &quot;{username}&quot; and their access will be
          permanently removed.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction intent="danger" onClick={onYesEvent} disabled={deleting}>
            {deleting ? <Spinner size="sm" label="Deleting" /> : <Trash2 size={16} aria-hidden />}
            {deleting ? 'Deleting…' : 'Delete user'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
