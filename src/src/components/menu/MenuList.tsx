'use client'
import { MenuItemDto } from '@/client'
import ErrorState from '@/components/shared/ErrorState'
import Loader from '@/components/shared/Loader'
import { Search } from '@/components/shared/Search'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useMenuItems } from '@/lib/hooks/useMenuItems'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { DeleteMenuItem } from './DeleteMenuItem'
import { MenuTree } from './MenuTree'
import './menu-list.css'

export const MenuList = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  const [searchStr, setSearchStr] = useState<string>('')
  const [deleteDialog, setDeleteDialog] = useState<{
    menuItemId: string
    displayName: string
  } | null>(null)

  const { isLoading, data, isError } = useMenuItems(0, 1000, searchStr || undefined)

  const handleDeleteComplete = () => {
    queryClient.invalidateQueries({ queryKey: [QueryNames.GetMenuItems] })
    setDeleteDialog(null)
  }

  const handleEdit = (menuItem: MenuItemDto) => {
    router.push(`/admin/cms/menus/${menuItem.id}/edit`)
  }

  const handleDelete = (menuItem: MenuItemDto) => {
    setDeleteDialog({
      menuItemId: menuItem.id!,
      displayName: menuItem.displayName!,
    })
  }

  return (
    <section className="menu-list">
      {deleteDialog && (
        <DeleteMenuItem
          menuItem={{
            displayName: deleteDialog.displayName,
            menuItemId: deleteDialog.menuItemId,
          }}
          onDismiss={handleDeleteComplete}
        />
      )}

      <div className="menu-list__toolbar">
        <Search
          onUpdate={setSearchStr}
          value={searchStr}
          placeholder="Search menu items…"
          label="Search menu items"
          className="menu-list__search"
        />
      </div>

      {isLoading ? (
        <Loader label="Loading menu items" />
      ) : isError ? (
        <ErrorState />
      ) : (
        <MenuTree items={data?.items || []} onEdit={handleEdit} onDelete={handleDelete} />
      )}
    </section>
  )
}
