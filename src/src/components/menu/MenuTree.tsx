'use client'
import { MenuItemDto } from '@/client'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Tree,
  TreeItem,
} from '@nuvui/react'
import {
  ChevronsDownUp,
  ChevronsUpDown,
  FileText,
  Folder,
  Link2,
  MousePointerClick,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import './menu-tree.css'

type TreeMenuItem = MenuItemDto & {
  children?: TreeMenuItem[]
}

interface MenuTreeProps {
  items: MenuItemDto[]
  onEdit?: (item: MenuItemDto) => void
  onDelete?: (item: MenuItemDto) => void
}

const targetLabels: Record<string, string> = {
  _self: 'Same window',
  _blank: 'New window',
  _parent: 'Parent frame',
  _top: 'Top frame',
}

// Build tree structure
const buildTree = (menuItems: MenuItemDto[]): TreeMenuItem[] => {
  const itemMap = new Map<string, TreeMenuItem>()
  const rootItems: TreeMenuItem[] = []

  // First pass: create a map of all items
  menuItems.forEach((item) => {
    if (item.id) {
      itemMap.set(item.id, { ...item, children: [] })
    }
  })

  // Second pass: build the tree structure
  menuItems.forEach((item) => {
    if (item.id) {
      const treeItem = itemMap.get(item.id)
      if (treeItem) {
        if (item.parentId && itemMap.has(item.parentId)) {
          const parent = itemMap.get(item.parentId)
          if (parent) {
            parent.children = parent.children || []
            parent.children.push(treeItem)
          }
        } else {
          rootItems.push(treeItem)
        }
      }
    }
  })

  // Show siblings in the order they appear in the menu.
  const sortByOrder = (list: TreeMenuItem[]): TreeMenuItem[] =>
    [...list]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item) => ({ ...item, children: sortByOrder(item.children ?? []) }))

  return sortByOrder(rootItems)
}

const collectParents = (list: TreeMenuItem[]): string[] =>
  list.flatMap((item) =>
    item.children && item.children.length > 0
      ? [item.id!, ...collectParents(item.children)]
      : []
  )

function MenuRowLabel({ item }: { item: TreeMenuItem }) {
  const hasChildren = (item.children?.length ?? 0) > 0
  return (
    <span className="menu-tree__label">
      <span className="menu-tree__order" title="Order">
        {item.order ?? 0}
      </span>
      <span
        className={`menu-tree__icon${hasChildren ? ' menu-tree__icon--group' : ''}`}
        aria-hidden="true"
      >
        {hasChildren ? <Folder size={15} /> : <FileText size={15} />}
      </span>
      <span className="menu-tree__name">{item.displayName}</span>
      {item.url && <span className="menu-tree__url text-mono text-xs">{item.url}</span>}
      {!item.isActive && (
        <Badge intent="neutral" variant="outline" className="menu-tree__badge">
          Inactive
        </Badge>
      )}
    </span>
  )
}

export const MenuTree = ({ items, onEdit, onDelete }: MenuTreeProps) => {
  const { can } = useGrantedPolicies()
  const treeItems = useMemo(() => buildTree(items), [items])
  const allParents = useMemo(() => collectParents(treeItems), [treeItems])

  // Top-level items start open, as before.
  const [expanded, setExpanded] = useState<string[]>(() =>
    treeItems.filter((item) => (item.children?.length ?? 0) > 0).map((item) => item.id!)
  )
  const [selection, setSelection] = useState<string[]>(() =>
    treeItems[0]?.id ? [treeItems[0].id] : []
  )

  const selected = items.find((item) => item.id === selection[0]) ?? null
  const parent = selected?.parentId ? items.find((item) => item.id === selected.parentId) : null
  const childCount = selected ? items.filter((item) => item.parentId === selected.id).length : 0

  const renderRows = (list: TreeMenuItem[]) =>
    list.map((item) => (
      <TreeItem
        key={item.id}
        value={item.id!}
        textValue={item.displayName ?? ''}
        label={<MenuRowLabel item={item} />}
      >
        {item.children && item.children.length > 0 ? renderRows(item.children) : null}
      </TreeItem>
    ))

  if (treeItems.length === 0) {
    return (
      <Empty className="menu-tree__empty">
        <EmptyMedia>
          <Folder size={22} aria-hidden />
        </EmptyMedia>
        <EmptyTitle>No menu items yet</EmptyTitle>
        <EmptyDescription>
          Menu items you create show up here as a tree, in the order visitors see them.
        </EmptyDescription>
      </Empty>
    )
  }

  const canEdit = Boolean(onEdit) && can(Permissions.CMSKIT_MENUS_UPDATE)
  const canDelete = Boolean(onDelete) && can(Permissions.CMSKIT_MENUS_DELETE)

  return (
    <div className="menu-tree">
      <Card className="menu-tree__panel">
        <CardHeader>
          <CardTitle>Structure</CardTitle>
          <CardDescription>
            {items.length} {items.length === 1 ? 'item' : 'items'}. Numbers show each item&apos;s
            order. Select one to inspect it.
          </CardDescription>
          {allParents.length > 0 && (
            <CardAction>
              {expanded.length < allParents.length ? (
                <Button size="sm" intent="ghost" onClick={() => setExpanded(allParents)}>
                  <ChevronsUpDown size={14} aria-hidden />
                  Expand all
                </Button>
              ) : (
                <Button size="sm" intent="ghost" onClick={() => setExpanded([])}>
                  <ChevronsDownUp size={14} aria-hidden />
                  Collapse all
                </Button>
              )}
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          <Tree
            aria-label="Menu items"
            className="menu-tree__tree"
            selectionMode="single"
            value={selection}
            onValueChange={setSelection}
            expanded={expanded}
            onExpandedChange={setExpanded}
          >
            {renderRows(treeItems)}
          </Tree>
        </CardContent>
      </Card>

      <Card className="menu-tree__inspector">
        {selected ? (
          <>
            <CardHeader>
              <p className="menu-tree__eyebrow">Inspector</p>
              <CardTitle>{selected.displayName}</CardTitle>
              <CardDescription>
                <span className="cluster cluster--xs">
                  <Badge intent={selected.isActive ? 'success' : 'neutral'}>
                    {selected.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Badge variant="outline">Order {selected.order ?? 0}</Badge>
                  {childCount > 0 && (
                    <Badge variant="outline">
                      {childCount} {childCount === 1 ? 'child' : 'children'}
                    </Badge>
                  )}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="menu-tree__facts">
                <div className="menu-tree__fact menu-tree__fact--full">
                  <dt>
                    <Link2 size={13} aria-hidden /> URL
                  </dt>
                  <dd className="text-mono">{selected.url || 'None (links to a page)'}</dd>
                </div>
                <div className="menu-tree__fact">
                  <dt>Parent</dt>
                  <dd>{parent?.displayName || 'Top level'}</dd>
                </div>
                <div className="menu-tree__fact">
                  <dt>
                    <MousePointerClick size={13} aria-hidden /> Opens in
                  </dt>
                  <dd>{targetLabels[selected.target ?? ''] ?? selected.target ?? 'Same window'}</dd>
                </div>
                <div className="menu-tree__fact">
                  <dt>Icon</dt>
                  <dd>{selected.icon || '—'}</dd>
                </div>
                <div className="menu-tree__fact">
                  <dt>CSS class</dt>
                  <dd className="text-mono">{selected.cssClass || '—'}</dd>
                </div>
                <div className="menu-tree__fact">
                  <dt>Element ID</dt>
                  <dd className="text-mono">{selected.elementId || '—'}</dd>
                </div>
                <div className="menu-tree__fact">
                  <dt>Permission</dt>
                  <dd className="text-mono">{selected.requiredPermissionName || 'Everyone'}</dd>
                </div>
              </dl>
            </CardContent>
            {(canEdit || canDelete) && (
              <CardFooter>
                <div className="menu-tree__actions">
                  {canDelete && (
                    <Button intent="danger" size="sm" onClick={() => onDelete!(selected)}>
                      <Trash2 size={14} aria-hidden />
                      Delete
                    </Button>
                  )}
                  {canEdit && (
                    <Button size="sm" onClick={() => onEdit!(selected)}>
                      <Pencil size={14} aria-hidden />
                      Edit item
                    </Button>
                  )}
                </div>
              </CardFooter>
            )}
          </>
        ) : (
          <CardContent>
            <Empty className="menu-tree__inspector-empty">
              <EmptyMedia>
                <MousePointerClick size={22} aria-hidden />
              </EmptyMedia>
              <EmptyTitle>Nothing selected</EmptyTitle>
              <EmptyDescription>
                Pick a menu item in the tree to see its details and actions.
              </EmptyDescription>
            </Empty>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
