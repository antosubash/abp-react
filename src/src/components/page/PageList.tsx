'use client'
import { VoloCmsKitAdminPagesPageDto } from '@/client'
import { CustomTable } from '@/components/shared/CustomTable'
import ErrorState from '@/components/shared/ErrorState'
import { Search } from '@/components/shared/Search'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { usePages } from '@/lib/hooks/usePages'
import { Permissions } from '@/lib/utils'
import { Badge, Button } from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { pagedFeatures, type PagedColumnDef } from '@/lib/table'
import { PaginationState, useTable } from '@tanstack/react-table'
import { ExternalLink, FileText, Home } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { PermissionActions } from '../permission/PermissionActions'
import { DeletePage } from './DeletePage'
import './page-list.css'

export const PageList = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  const [searchStr, setSearchStr] = useState<string>('')
  const [deleteDialog, setDeleteDialog] = useState<{ pageId: string; title: string } | null>(null)
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const { isLoading, data, isError } = usePages(
    pagination.pageIndex,
    pagination.pageSize,
    searchStr || undefined
  )

  const handleDeleteComplete = () => {
    queryClient.invalidateQueries({ queryKey: [QueryNames.GetPages] })
    setDeleteDialog(null)
  }

  const columns = useMemo(
    () =>
      getPageColumns({
        onEdit: (page) => {
          // Navigate to edit page
          router.push(`/admin/cms/pages/${page.id}/edit`)
        },
        onDelete: (page) =>
          setDeleteDialog({
            pageId: page.id!,
            title: page.title!,
          }),
      }),
    [router]
  )

  const table = useTable({
    features: pagedFeatures,
    data: data?.items ?? [],
    rowCount: data?.totalCount ?? 0,
    state: { pagination },
    columns,
    onPaginationChange: setPagination,
    manualPagination: true,
  })

  if (isError) return <ErrorState />

  return (
    <section className="page-list">
      {deleteDialog && (
        <DeletePage
          page={{
            title: deleteDialog.title,
            pageId: deleteDialog.pageId,
          }}
          onDismiss={handleDeleteComplete}
        />
      )}
      <div className="page-list__toolbar">
        <Search
          onUpdate={setSearchStr}
          value={searchStr}
          placeholder="Search pages…"
          label="Search pages"
          className="page-list__search"
        />
        {!isLoading && (
          <p className="text-sm text-muted" role="status">
            {data?.totalCount ?? 0} {data?.totalCount === 1 ? 'page' : 'pages'}
          </p>
        )}
      </div>
      <CustomTable<VoloCmsKitAdminPagesPageDto>
        table={table}
        totalCount={data?.totalCount ?? 0}
        pageSize={pagination.pageSize}
        isLoading={isLoading}
        emptyStateMessage={searchStr ? `No pages match “${searchStr}”` : 'No pages yet'}
        aria-label="CMS pages"
      />
    </section>
  )
}

const getPageColumns = (actions: {
  onEdit: (page: VoloCmsKitAdminPagesPageDto) => void
  onDelete: (page: VoloCmsKitAdminPagesPageDto) => void
}): PagedColumnDef<VoloCmsKitAdminPagesPageDto>[] => [
  {
    header: 'Page Management',
    columns: [
      {
        accessorKey: 'title',
        header: 'Page',
        cell: (info) => {
          const page = info.row.original
          return (
            <div className="page-list__page">
              <span className="page-list__page-icon" aria-hidden="true">
                {page.isHomePage ? <Home size={16} /> : <FileText size={16} />}
              </span>
              <span className="page-list__page-text">
                <span className="page-list__title">{page.title || 'Untitled page'}</span>
                <span className="page-list__slug text-mono text-xs">/{page.slug}</span>
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: 'isHomePage',
        header: 'Status',
        cell: (info) => {
          const page = info.row.original
          return (
            <div className="cluster cluster--xs">
              {page.isHomePage ? (
                <Badge intent="primary">
                  <Home size={12} aria-hidden /> Home page
                </Badge>
              ) : (
                <Badge intent="neutral">Page</Badge>
              )}
              {page.layoutName && <Badge variant="outline">Layout: {page.layoutName}</Badge>}
              {page.style && <Badge variant="outline">Custom CSS</Badge>}
              {page.script && <Badge variant="outline">Custom JS</Badge>}
            </div>
          )
        },
      },
      {
        accessorKey: 'creationTime',
        header: 'Created',
        cell: (info) => (
          <span className="page-list__date">
            {new Date(info.getValue() as string).toLocaleDateString()}
          </span>
        ),
      },
      {
        accessorKey: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: (info) => {
          const page = info.row.original
          return (
            <div className="page-list__actions">
              <Button asChild size="sm" intent="ghost">
                <Link href={`/pages/${page.slug}`} aria-label={`View ${page.title ?? 'page'}`}>
                  <ExternalLink size={14} aria-hidden />
                  View
                </Link>
              </Button>
              <PermissionActions
                actions={[
                  {
                    icon: 'pencil',
                    policy: Permissions.CMSKIT_PAGES_UPDATE,
                    callback: () => actions.onEdit(page),
                  },
                  {
                    icon: 'trash',
                    policy: Permissions.CMSKIT_PAGES_DELETE,
                    callback: () => actions.onDelete(page),
                  },
                ]}
              />
            </div>
          )
        },
      },
    ],
  },
]
