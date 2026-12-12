'use client'
import { TenantDto, TenantUpdateDto } from '@/client'
import { CustomTable } from '@/components/shared/CustomTable'
import ErrorState from '@/components/shared/ErrorState'
import { Search } from '@/components/shared/Search'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useTenants } from '@/lib/hooks/useTenants'
import { Permissions } from '@/lib/utils'
import { Avatar, AvatarFallback, Badge } from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { pagedFeatures, type PagedColumnDef } from '@/lib/table'
import { PaginationState, useTable } from '@tanstack/react-table'
import { Globe } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PermissionActions } from '../permission/PermissionActions'
import { DeleteTenant } from './DeleteTenant'
import { FeatureList } from './FeatureList'
import { TenantEdit, TenantExtraProperties } from './TenantEdit'
import './tenant.css'

function initialsOf(name?: string | null) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'T'
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function toTenantDto(tenant: TenantDto) {
  return {
    ...tenant,
    extraProperties: tenant.extraProperties
      ? (tenant.extraProperties as TenantExtraProperties)
      : undefined,
  } as TenantUpdateDto & { extraProperties?: TenantExtraProperties }
}

export const TenantList = () => {
  const queryClient = useQueryClient()
  const [searchStr, setSearchStr] = useState<string | undefined>()
  const [tenantActionDialog, setTenantActionDialog] = useState<{
    tenantId: string
    tenantDto: TenantUpdateDto & { extraProperties?: TenantExtraProperties }
    dialgoType?: 'edit' | 'manage_features' | 'delete'
  } | null>()

  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const { isLoading, data, isError } = useTenants(pageIndex, pageSize, searchStr)
  const pagination = useMemo(
    () => ({
      pageIndex,
      pageSize,
    }),
    [pageIndex, pageSize]
  )

  const defaultColumns: PagedColumnDef<TenantDto>[] = useMemo(
    () => [
      {
        header: 'Tenant Management',
        columns: [
          {
            accessorKey: 'name',
            header: 'Tenant',
            cell: (info) => {
              const name = info.getValue() as string | null | undefined
              return (
                <div className="tenant-cell">
                  <Avatar shape="square" size="sm" className="tenant-cell__avatar">
                    <AvatarFallback aria-hidden="true">{initialsOf(name)}</AvatarFallback>
                  </Avatar>
                  <div className="tenant-cell__text">
                    <span className="tenant-cell__name">{name}</span>
                    {info.row.original.id && (
                      <span className="tenant-cell__id">{info.row.original.id}</span>
                    )}
                  </div>
                </div>
              )
            },
          },
          {
            id: 'host',
            header: 'Host',
            cell: (info) => {
              const host = (info.row.original.extraProperties as TenantExtraProperties | null)
                ?.Host
              return host ? (
                <span className="tenant-cell__host">
                  <Globe size={14} aria-hidden />
                  {host}
                </span>
              ) : (
                <span className="text-sm text-muted">Shared host</span>
              )
            },
          },
          {
            id: 'status',
            header: 'Status',
            cell: (info) => {
              const isActive = info.row.original.extraProperties?.IsActive !== false
              return (
                <Badge intent={isActive ? 'success' : 'neutral'} variant="outline">
                  {isActive ? 'Active' : 'Inactive'}
                </Badge>
              )
            },
          },
          {
            accessorKey: 'actions',
            header: 'Actions',
            cell: (info) => {
              return (
                <PermissionActions
                  actions={[
                    {
                      icon: 'features',
                      policy: Permissions.TENANTS_MANAGE_FEATURES,
                      callback: () => {
                        setTenantActionDialog({
                          dialgoType: 'manage_features',
                          tenantId: info.row.original.id!,
                          tenantDto: toTenantDto(info.row.original),
                        })
                      },
                    },
                    {
                      icon: 'pencil',
                      policy: Permissions.TENANTS_UPDATE,
                      callback: () => {
                        setTenantActionDialog({
                          dialgoType: 'edit',
                          tenantId: info.row.original.id!,
                          tenantDto: toTenantDto(info.row.original),
                        })
                      },
                    },
                    {
                      icon: 'trash',
                      policy: Permissions.TENANTS_DELETE,
                      callback: () => {
                        setTenantActionDialog({
                          tenantId: info.row.original.id as string,
                          tenantDto: toTenantDto(info.row.original),
                          dialgoType: 'delete',
                        })
                      },
                    },
                  ]}
                />
              )
            },
          },
        ],
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tenantActionDialog]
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

  if (isError) {
    return (
      <ErrorState
        title="Tenants couldn't be loaded"
        description="Check your connection and permissions, then try again."
      />
    )
  }

  const totalCount = data?.totalCount ?? 0

  return (
    <div className="tenant-list stack">
      {tenantActionDialog?.dialgoType === 'edit' && (
        <TenantEdit
          tenantDto={tenantActionDialog.tenantDto}
          tenantId={tenantActionDialog.tenantId}
          onDismiss={() => {
            queryClient.invalidateQueries({ queryKey: [QueryNames.GetTenants] })
            setTenantActionDialog(null)
          }}
        />
      )}
      {tenantActionDialog?.dialgoType === 'delete' && (
        <DeleteTenant
          tenant={{
            tenantId: tenantActionDialog.tenantId,
            tenantName: tenantActionDialog.tenantDto.name,
          }}
          onDismiss={() => {
            queryClient.invalidateQueries({ queryKey: [QueryNames.GetTenants] })
            setTenantActionDialog(null)
          }}
        />
      )}
      {tenantActionDialog?.dialgoType === 'manage_features' && (
        <FeatureList
          onDismiss={() => setTenantActionDialog(null)}
          tenantId={tenantActionDialog.tenantId}
        />
      )}
      <div className="tenant-list__toolbar">
        <Search
          onUpdate={onSearchUpdateEvent}
          value={searchStr ?? ''}
          placeholder="Search tenants…"
          label="Search tenants"
          className="tenant-list__search"
        />
        {!isLoading && (
          <p className="text-sm text-muted" role="status">
            {totalCount} {totalCount === 1 ? 'tenant' : 'tenants'}
          </p>
        )}
      </div>
      <CustomTable<TenantDto>
        table={table}
        totalCount={totalCount}
        pageSize={pageSize}
        isLoading={isLoading}
        emptyStateMessage={searchStr ? 'No tenants match your search' : 'No tenants yet'}
        aria-label="Tenants"
      />
    </div>
  )
}
