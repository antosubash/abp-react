'use client'
import { tenantDelete } from '@/client'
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

type DeleteTenantProps = {
  tenant: { tenantId: string; tenantName: string }
  onDismiss: () => void
}
export const DeleteTenant = ({
  tenant: { tenantId, tenantName },
  onDismiss,
}: DeleteTenantProps) => {
  const [open, setOpen] = useState<boolean>(false)
  const [deleting, setDeleting] = useState(false)

  const onYesEvent = async (event: MouseEvent) => {
    // Keep the dialog open until the request has finished.
    event.preventDefault()
    setDeleting(true)
    try {
      await tenantDelete({
        path: { id: tenantId },
      })
      toast('Tenant deleted', {
        description: `Tenant "${tenantName}" has been deleted.`,
        intent: 'success',
      })
      onDismiss()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Tenant not deleted', {
          description: `There was a problem deleting the tenant "${tenantName}". Please try again.`,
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
        <AlertDialogTitle>Delete tenant &ldquo;{tenantName}&rdquo;?</AlertDialogTitle>
        <AlertDialogDescription>
          The tenant, its users and its data will be removed for good. This can&apos;t be undone.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction intent="danger" disabled={deleting} onClick={onYesEvent}>
            {deleting ? 'Deleting…' : 'Delete tenant'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
