'use client'
import { IdentityRoleDto, IdentityRoleUpdateDto } from '@/client'
import { CustomTable } from '@/components/shared/CustomTable'
import ErrorState from '@/components/shared/ErrorState'
import { Search } from '@/components/shared/Search'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useRoles } from '@/lib/hooks/useRoles'
import { Permissions, USER_ROLE } from '@/lib/utils'
import { Badge } from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { pagedFeatures, type PagedColumnDef } from '@/lib/table'
import { PaginationState, useTable } from '@tanstack/react-table'
import { Eye, EyeOff, Lock, Shield, ShieldCheck, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { PermissionActions } from '../permission/PermissionActions'
import { DeleteRole } from './DeleteRole'
import { RoleEdit } from './RoleEdit'
import './role-list.css'

const formatDate = (value?: string) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export const RoleList = () => {
  const [searchStr, setSearchStr] = useState<string | undefined>()
  const [roleActionDialog, setRoleActionDialog] = useState<{
    roleId: string
    roleDto: IdentityRoleUpdateDto
    dialogType?: 'edit' | 'permission' | 'delete'
  } | null>()

  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const pagination = useMemo(
    () => ({
      pageIndex,
      pageSize,
    }),
    [pageIndex, pageSize]
  )

  const { isLoading, data, isError } = useRoles(pageIndex, pageSize, searchStr)
  const queryClient = useQueryClient()

  const router = useRouter()
  const defaultColumns: PagedColumnDef<IdentityRoleDto>[] = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Role',
        cell: (info) => {
          const role = info.row.original
          const isAdmin = !!role.name?.includes(USER_ROLE.ADMIN)
          return (
            <div className="role-list__identity">
              <span
                className={`role-list__icon${isAdmin ? ' role-list__icon--admin' : ''}`}
                aria-hidden="true"
              >
                {isAdmin ? <ShieldCheck size={16} /> : <Shield size={16} />}
              </span>
              <span className="role-list__name">{role.name}</span>
              {role.isStatic && (
                <Badge variant="outline">
                  <Lock size={12} aria-hidden />
                  System
                </Badge>
              )}
            </div>
          )
        },
      },
      {
        id: 'is_default',
        header: 'Assignment',
        cell: (info) =>
          info.row.original?.isDefault ? (
            <Badge intent="primary">
              <Sparkles size={12} aria-hidden />
              Default
            </Badge>
          ) : (
            <Badge variant="outline">Manual</Badge>
          ),
      },
      {
        id: 'is_public',
        header: 'Visibility',
        cell: (info) =>
          info.row.original?.isPublic ? (
            <Badge intent="success" variant="outline">
              <Eye size={12} aria-hidden />
              Public
            </Badge>
          ) : (
            <Badge variant="outline">
              <EyeOff size={12} aria-hidden />
              Private
            </Badge>
          ),
      },
      {
        id: 'created',
        header: 'Created',
        cell: (info) => (
          <span className="text-sm text-muted">{formatDate(info.row.original.creationTime)}</span>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: (info) => {
          return (
            <div className="role-list__actions">
              <PermissionActions
                actions={[
                  {
                    icon: 'permission',
                    policy: Permissions.ROLES_MANAGE_PERMISSIONS,
                    callback: () => {
                      router.push(`/admin/permissions/role/${info.row.original.name}`)
                    },
                  },
                  {
                    icon: 'pencil',
                    policy: Permissions.ROLES_UPDATE,
                    callback: () => {
                      setRoleActionDialog({
                        roleId: info.row.original.id as string,
                        roleDto: info.row.original as IdentityRoleUpdateDto,
                        dialogType: 'edit',
                      })
                    },
                  },
                  {
                    icon: 'trash',
                    policy: Permissions.ROLES_DELETE,
                    visible: !info.row.original.name?.includes(USER_ROLE.ADMIN),
                    callback: () => {
                      setRoleActionDialog({
                        roleId: info.row.original.id as string,
                        roleDto: info.row.original as IdentityRoleUpdateDto,
                        dialogType: 'delete',
                      })
                    },
                  },
                ]}
              />
            </div>
          )
        },
      },
    ],
    [router]
  )

  const onSearchUpdateEvent = (value: string) => {
    setSearchStr(value)
  }

  const table = useTable({
    features: pagedFeatures,
    data: data?.items ?? [],
    rowCount: data?.totalCount ?? 0,
    state: {
      pagination,
    },
    columns: defaultColumns,
    onPaginationChange: setPagination,
    manualPagination: true,
  })

  const totalCount = data?.totalCount ?? 0

  return (
    <section className="role-list" aria-label="Roles">
      {roleActionDialog?.dialogType === 'edit' && (
        <RoleEdit
          roleId={roleActionDialog.roleId}
          roleDto={roleActionDialog.roleDto}
          onDismiss={() => {
            queryClient.invalidateQueries({ queryKey: [QueryNames.GetRoles] })
            setRoleActionDialog(null)
          }}
        />
      )}
      {roleActionDialog?.dialogType === 'delete' && (
        <DeleteRole
          role={{
            roleId: roleActionDialog.roleId,
            roleName: roleActionDialog.roleDto.name,
          }}
          onDismiss={() => {
            queryClient.invalidateQueries({ queryKey: [QueryNames.GetRoles] })
            setRoleActionDialog(null)
          }}
        />
      )}
      {/* Permission navigation is handled by RolePermission component */}

      <div className="role-list__toolbar">
        <Search
          onUpdate={onSearchUpdateEvent}
          value={searchStr ?? ''}
          placeholder="Search roles…"
          label="Search roles"
          className="role-list__search"
        />
        {!isLoading && !isError && (
          <p className="role-list__count" role="status">
            <strong>{totalCount}</strong> {totalCount === 1 ? 'role' : 'roles'}
            {searchStr && <> matching &ldquo;{searchStr}&rdquo;</>}
          </p>
        )}
      </div>

      {isError ? (
        <ErrorState
          title="Couldn't load the roles"
          description="Check your connection and try again in a moment."
        />
      ) : (
        <CustomTable<IdentityRoleDto>
          table={table}
          totalCount={totalCount}
          pageSize={pageSize}
          isLoading={isLoading}
          aria-label="Roles"
          emptyStateMessage={searchStr ? `No roles match “${searchStr}”` : 'No roles yet'}
        />
      )}
    </section>
  )
}
