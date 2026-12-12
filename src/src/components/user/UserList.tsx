'use client'
import { IdentityUserDto, IdentityUserUpdateDto } from '@/client'
import { CustomTable } from '@/components/shared/CustomTable'
import ErrorState from '@/components/shared/ErrorState'
import { Search } from '@/components/shared/Search'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useUserRoles } from '@/lib/hooks/useUserRoles'
import { useUsers } from '@/lib/hooks/useUsers'
import { Permissions, USER_ROLE } from '@/lib/utils'
import { Avatar, AvatarFallback, Badge, Skeleton } from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { pagedFeatures, type PagedColumnDef } from '@/lib/table'
import { PaginationState, useTable } from '@tanstack/react-table'
import { CircleCheck, CircleSlash } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { PermissionActions } from '../permission/PermissionActions'
import { DeleteUser } from './DeleteUser'
import { UserEdit } from './UserEdit'
import './user-list.css'
import { displayNameOf, initialsOf } from './user-utils'

type UserActionDialogState = {
  userId: string
  userDto: IdentityUserUpdateDto
  dialogType: 'edit' | 'permission' | 'delete'
} | null

export const UserList = () => {
  const queryClient = useQueryClient()

  const [searchStr, setSearchStr] = useState<string>('')
  const [userActionDialog, setUserActionDialog] = useState<UserActionDialogState>(null)
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const { isLoading, data, isError } = useUsers(
    pagination.pageIndex,
    pagination.pageSize,
    searchStr || undefined
  )

  const handleActionComplete = () => {
    queryClient.invalidateQueries({ queryKey: [QueryNames.GetUsers] })
    queryClient.invalidateQueries({ queryKey: [QueryNames.GetUserRoles] })
    setUserActionDialog(null)
  }

  const router = useRouter()
  const columns = useMemo(
    () =>
      getUserColumns({
        onEdit: (user) =>
          setUserActionDialog({
            userId: user.id!,
            userDto: user as IdentityUserUpdateDto,
            dialogType: 'edit',
          }),
        onPermission: (user) => router.push(`/admin/permissions/user/${user.userName}`),
        onDelete: (user) =>
          setUserActionDialog({
            userId: user.id!,
            userDto: user as IdentityUserUpdateDto,
            dialogType: 'delete',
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

  const totalCount = data?.totalCount ?? 0

  return (
    <section className="user-list" aria-label="Users">
      {userActionDialog && (
        <>
          {userActionDialog.dialogType === 'edit' && (
            <UserEdit
              userId={userActionDialog.userId}
              userDto={userActionDialog.userDto}
              onDismiss={handleActionComplete}
            />
          )}
          {/* Permission navigation is handled by UserPermission component */}
          {userActionDialog.dialogType === 'delete' && (
            <DeleteUser
              user={{
                username: userActionDialog.userDto.userName!,
                userId: userActionDialog.userId,
              }}
              onDismiss={handleActionComplete}
            />
          )}
        </>
      )}

      <div className="user-list__toolbar">
        <Search
          onUpdate={setSearchStr}
          value={searchStr}
          placeholder="Search by name, username or email…"
          label="Search users"
          className="user-list__search"
        />
        {!isLoading && !isError && (
          <p className="user-list__count" role="status">
            <strong>{totalCount}</strong> {totalCount === 1 ? 'user' : 'users'}
            {searchStr && <> matching &ldquo;{searchStr}&rdquo;</>}
          </p>
        )}
      </div>

      {isError ? (
        <ErrorState
          title="Couldn't load the users"
          description="Check your connection and try again in a moment."
        />
      ) : (
        <CustomTable<IdentityUserDto>
          table={table}
          totalCount={totalCount}
          pageSize={pagination.pageSize}
          isLoading={isLoading}
          aria-label="Users"
          emptyStateMessage={searchStr ? `No users match “${searchStr}”` : 'No users yet'}
        />
      )}
    </section>
  )
}

/** Avatar, name and email of a user, for the first column. */
const UserIdentity = ({ user }: { user: IdentityUserDto }) => {
  const name = displayNameOf(user)
  return (
    <div className="user-list__identity">
      <Avatar size="sm" className="user-list__avatar">
        <AvatarFallback aria-hidden="true">{initialsOf(user)}</AvatarFallback>
      </Avatar>
      <div className="user-list__identity-text">
        <span className="user-list__name">
          {name}
          {name !== user.userName && <span className="user-list__handle">@{user.userName}</span>}
        </span>
        <span className="user-list__email">{user.email || 'No email on file'}</span>
      </div>
    </div>
  )
}

/** The roles a user holds, as badges. */
const UserRoles = ({ userId }: { userId: string }) => {
  const { data, isLoading, isError } = useUserRoles({ userId })

  if (isLoading) return <Skeleton shape="text" className="user-list__roles-skeleton" />
  if (isError) return <span className="text-sm text-muted">Unavailable</span>

  const items = data?.items ?? []
  if (items.length === 0) return <span className="text-sm text-muted">No roles</span>

  const shown = items.slice(0, 3)
  return (
    <div className="cluster cluster--xs">
      {shown.map((role) => (
        <Badge
          key={role.id ?? role.name}
          intent="primary"
          variant={role.name?.includes(USER_ROLE.ADMIN) ? 'solid' : 'outline'}
        >
          {role.name}
        </Badge>
      ))}
      {items.length > shown.length && (
        <Badge variant="outline">+{items.length - shown.length} more</Badge>
      )}
    </div>
  )
}

const getUserColumns = (actions: {
  onEdit: (user: IdentityUserDto) => void
  onPermission: (user: IdentityUserDto) => void
  onDelete: (user: IdentityUserDto) => void
}): PagedColumnDef<IdentityUserDto>[] => [
  {
    accessorKey: 'userName',
    header: 'User',
    cell: (info) => <UserIdentity user={info.row.original} />,
  },
  {
    id: 'roles',
    header: 'Roles',
    cell: (info) => (info.row.original.id ? <UserRoles userId={info.row.original.id} /> : null),
  },
  {
    accessorKey: 'isActive',
    header: 'Status',
    cell: (info) =>
      info.getValue() ? (
        <Badge intent="success" variant="outline">
          <CircleCheck size={12} aria-hidden />
          Active
        </Badge>
      ) : (
        <Badge variant="outline">
          <CircleSlash size={12} aria-hidden />
          Inactive
        </Badge>
      ),
  },
  {
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    cell: (info) => (
      <div className="user-list__actions">
        <PermissionActions
          actions={[
            {
              icon: 'permission',
              policy: Permissions.USERS_MANAGE_PERMISSIONS,
              callback: () => actions.onPermission(info.row.original),
            },
            {
              icon: 'pencil',
              policy: Permissions.USERS_UPDATE,
              callback: () => actions.onEdit(info.row.original),
            },
            {
              icon: 'trash',
              policy: Permissions.USERS_DELETE,
              visible: !info.row.original.userName?.includes(USER_ROLE.ADMIN),
              callback: () => actions.onDelete(info.row.original),
            },
          ]}
        />
      </div>
    ),
  },
]
