'use client'
import { menuItemAdminDelete } from '@/client'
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
import { type MouseEvent, useState } from 'react'
import './menu-list.css'

interface DeleteMenuItemProps {
  menuItem: {
    displayName: string
    menuItemId: string
  }
  onDismiss: () => void
}

export const DeleteMenuItem = ({ menuItem, onDismiss }: DeleteMenuItemProps) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (event: MouseEvent) => {
    // Keep the dialog open until the request has finished.
    event.preventDefault()
    setIsDeleting(true)
    try {
      await menuItemAdminDelete({
        path: { id: menuItem.menuItemId },
      })
      toast('Menu item deleted', {
        description: 'Menu item deleted successfully',
        intent: 'success',
      })
      onDismiss()
    } catch (error) {
      console.error('Error deleting menu item:', error)
      toast('Error', {
        description: 'Failed to delete menu item. Please try again.',
        intent: 'danger',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !isDeleting) onDismiss()
      }}
    >
      <AlertDialogContent size="sm">
        <div className="menu-delete">
          <span className="menu-delete__tile" aria-hidden="true">
            <Trash2 size={20} />
          </span>
          <AlertDialogTitle>Delete this menu item?</AlertDialogTitle>
          <AlertDialogDescription>
            &quot;{menuItem.displayName}&quot; will be removed from the site menu. This action
            cannot be undone.
          </AlertDialogDescription>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction intent="danger" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting && <Spinner size="sm" label="" />}
            {isDeleting ? 'Deleting…' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
