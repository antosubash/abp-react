'use client'
import { pageAdminDelete } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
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
import { useQueryClient } from '@tanstack/react-query'
import { FileText, Trash2 } from 'lucide-react'
import { type MouseEvent, useState } from 'react'
import './page-admin.css'

export type DeletePageProps = {
  page: {
    title: string
    pageId: string
  }
  onDismiss?: () => void
}

export const DeletePage = ({ page, onDismiss }: DeletePageProps) => {
  const queryClient = useQueryClient()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (event: MouseEvent) => {
    // Keep the dialog open until the request has finished.
    event.preventDefault()
    setIsDeleting(true)
    try {
      await pageAdminDelete({
        path: { id: page.pageId },
      })
      toast('Page deleted', { description: 'Page Deleted Successfully', intent: 'success' })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetPages] })
      onDismiss?.()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Failed', {
          description: "Page deletion wasn't successful.",
          intent: 'danger',
        })
      }
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog
      open={true}
      onOpenChange={(open) => {
        if (!open && !isDeleting) onDismiss?.()
      }}
    >
      <AlertDialogContent size="sm">
        <div className="page-admin__confirm">
          <span className="page-admin__danger-tile" aria-hidden="true">
            <Trash2 size={20} />
          </span>
          <AlertDialogTitle>Delete this page?</AlertDialogTitle>
          <AlertDialogDescription>
            The page and its content will be removed for everyone. This action cannot be undone.
          </AlertDialogDescription>
          <div className="page-admin__subject">
            <span className="cluster cluster--xs">
              <FileText size={14} aria-hidden />
              <strong>{page.title}</strong>
            </span>
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction intent="danger" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting && <Spinner size="sm" label="" />}
            {isDeleting ? 'Deleting…' : 'Delete page'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
