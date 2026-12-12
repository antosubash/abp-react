'use client'
import { roleDelete } from '@/client'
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

type DeleteRoleProps = {
  role: { roleId: string; roleName: string }
  onDismiss: () => void
}
export const DeleteRole = ({ role: { roleId, roleName }, onDismiss }: DeleteRoleProps) => {
  const [open, setOpen] = useState<boolean>(false)
  const [deleting, setDeleting] = useState(false)

  const onYesEvent = async (event: MouseEvent) => {
    // Keep the dialog open until the request is through.
    event.preventDefault()
    setDeleting(true)
    try {
      await roleDelete({
        path: { id: roleId },
      })
      toast('Role deleted', {
        description: `Role "${roleName}" has been deleted successfully.`,
        intent: 'success',
      })
      onDismiss()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast("Couldn't delete the role", {
          description: `There was a problem when deleting the role ${roleName}. Kindly try again.`,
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
        <AlertDialogTitle>Delete the role “{roleName}”?</AlertDialogTitle>
        <AlertDialogDescription>
          This action cannot be undone. Everyone who holds this role loses the permissions that come
          with it.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction intent="danger" onClick={onYesEvent} disabled={deleting}>
            {deleting ? <Spinner size="sm" label="Deleting" /> : <Trash2 size={16} aria-hidden />}
            {deleting ? 'Deleting…' : 'Delete role'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
