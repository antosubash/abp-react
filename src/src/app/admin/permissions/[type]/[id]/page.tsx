'use client'

import { PermissionGrantInfoDto, permissionsUpdate, UpdatePermissionsDto } from '@/client'
import { PermissionChangeHistory } from '@/components/permission/PermissionChangeHistory'
import { PermissionPanel, type PermissionGroupView } from '@/components/permission/PermissionPanel'
import type { PermissionChange } from '@/components/permission/useEnhancedPermissionChanges'
import { PageHeader } from '@/components/shared/PageHeader'
import { usePermissions } from '@/lib/hooks/usePermissions'
import { useTranslation } from '@/lib/hooks/useTranslation'
import { useUserExists } from '@/lib/hooks/useUserExists'
import { useUserRoles } from '@/lib/hooks/useUserRoles'
import { PermissionProvider, USER_ROLE } from '@/lib/utils'
import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Skeleton,
  Spinner,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CircleCheck, RotateCcw, Save, ShieldCheck, UserX } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import './permissions-page.css'

type PermissionGroup = { displayName: string; permissions: PermissionGrantInfoDto[] }

/** What's saved on the server, by permission name. */
const snapshotOf = (groups: PermissionGroup[]) =>
  new Map(
    groups.flatMap((group) =>
      group.permissions.map((p) => [p.name ?? '', !!p.isGranted] as [string, boolean])
    )
  )

export default function PermissionsPage() {
  const params = useParams()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [hasAllGranted, setHasAllGranted] = useState(false)
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [changes, setChanges] = useState<PermissionChange[]>([])
  const [savedGrants, setSavedGrants] = useState<Map<string, boolean>>(() => new Map())

  const queryClient = useQueryClient()

  const entityType = params.type as 'role' | 'user'
  const entityId = params.id as string

  // Check if user exists when entity type is user
  const userExists = useUserExists({
    username: entityType === 'user' ? entityId : '',
  })

  // Only fetch user roles if we have a valid user ID and entity type is user
  const userRoles = useUserRoles({
    userId: entityType === 'user' && userExists.data?.id ? userExists.data.id : '',
  })

  const { data, isLoading: permissionsLoading } = usePermissions(
    entityType === 'role' ? PermissionProvider.R : PermissionProvider.U,
    entityType === 'user' ? userExists.data?.id : entityId
  )

  // Get translations for permission names
  const { data: translationData } = useTranslation()

  // Helper function to get translated permission name
  const getTranslatedPermissionName = (permissionName: string): string => {
    if (!translationData?.resources) {
      return permissionName
    }

    // Try to find translation in different resources
    for (const resourceName in translationData.resources) {
      const resource = translationData.resources[resourceName]
      if (resource?.texts && resource.texts[permissionName]) {
        return resource.texts[permissionName]
      }
    }

    return permissionName
  }

  useEffect(() => {
    if (data?.groups) {
      // Group permissions by the first two parts when split by dots
      const groupedPermissions = data.groups.reduce((acc: PermissionGroup[], group) => {
        group.permissions?.forEach((permission) => {
          const parts = (permission.name ?? '').split('.')
          const groupKey = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : (parts[0] ?? '')

          let existingGroup = acc.find((g) => g.displayName === groupKey)
          if (!existingGroup) {
            existingGroup = {
              displayName: groupKey,
              permissions: [],
            }
            acc.push(existingGroup)
          }

          existingGroup.permissions.push(permission)
        })
        return acc
      }, [])

      setPermissionGroups(groupedPermissions)
      setSavedGrants(snapshotOf(groupedPermissions))
      setChanges([])
    }
  }, [data])

  useEffect(() => {
    if (permissionGroups.length > 0) {
      const allGranted = permissionGroups
        .map((g) => g.permissions?.every((p) => p.isGranted))
        .every((e) => e)
      setHasAllGranted(allGranted)
    }
  }, [permissionGroups])

  const hasAdmin =
    entityType === 'role'
      ? entityId.includes(USER_ROLE.ADMIN)
      : userRoles?.data?.items?.some((role) => role.name?.includes(USER_ROLE.ADMIN)) || false

  const filteredGroups: PermissionGroupView[] = searchTerm
    ? permissionGroups
        .map((group) => ({
          ...group,
          permissions: group.permissions?.filter((permission) => {
            const translatedName = getTranslatedPermissionName(permission.name ?? '')
            return (
              translatedName.toLowerCase().includes(searchTerm.toLowerCase()) ||
              permission.name?.toLowerCase().includes(searchTerm.toLowerCase())
            )
          }),
        }))
        .filter((group) => group.permissions && group.permissions.length > 0)
    : permissionGroups

  const isPending = (permission: PermissionGrantInfoDto) => {
    const saved = savedGrants.get(permission.name ?? '')
    return saved !== undefined && saved !== !!permission.isGranted
  }

  const pending = useMemo(() => {
    const all = permissionGroups.flatMap((g) => g.permissions)
    const changed = all.filter((p) => {
      const saved = savedGrants.get(p.name ?? '')
      return saved !== undefined && saved !== !!p.isGranted
    })
    return {
      total: changed.length,
      granted: changed.filter((p) => p.isGranted).length,
      revoked: changed.filter((p) => !p.isGranted).length,
    }
  }, [permissionGroups, savedGrants])

  const handlePermissionChange = () => {
    setHasChanges(true)
  }

  const handleToggle = (permission: PermissionGrantInfoDto) => {
    const oldValue = !!permission.isGranted
    permission.isGranted = !permission.isGranted
    setPermissionGroups([...permissionGroups])
    setChanges((prev) => [
      ...prev,
      {
        permissionName: permission.name ?? '',
        oldValue,
        newValue: !oldValue,
        timestamp: Date.now(),
      },
    ])
    handlePermissionChange()
  }

  const handleGrantAll = () => {
    const newValue = !hasAllGranted
    const timestamp = Date.now()
    const newChanges: PermissionChange[] = permissionGroups.flatMap((group) =>
      group.permissions
        .filter((permission) => !!permission.isGranted !== newValue)
        .map((permission) => ({
          permissionName: permission.name ?? '',
          oldValue: !newValue,
          newValue,
          timestamp,
        }))
    )
    setPermissionGroups((groups) =>
      groups.map((group) => ({
        ...group,
        permissions: group.permissions?.map((permission) => ({
          ...permission,
          isGranted: newValue,
        })),
      }))
    )
    setHasAllGranted(newValue)
    setChanges((prev) => [...prev, ...newChanges])
    setHasChanges(true)
  }

  const handleUndo = () => {
    const last = changes[changes.length - 1]
    if (!last) return
    setPermissionGroups((groups) =>
      groups.map((group) => ({
        ...group,
        permissions: group.permissions.map((permission) =>
          permission.name === last.permissionName
            ? { ...permission, isGranted: last.oldValue }
            : permission
        ),
      }))
    )
    setChanges((prev) => prev.slice(0, -1))
    setHasChanges(changes.length > 1)
  }

  const handleReset = () => {
    setPermissionGroups((groups) =>
      groups.map((group) => ({
        ...group,
        permissions: group.permissions.map((permission) => ({
          ...permission,
          isGranted: savedGrants.get(permission.name ?? '') ?? permission.isGranted,
        })),
      }))
    )
    setChanges([])
    setHasChanges(false)
  }

  const onSubmit = async (e?: React.SyntheticEvent) => {
    e?.preventDefault()
    setIsLoading(true)

    try {
      const payload = permissionGroups
        ?.map((p) =>
          p!.permissions!.map((grant) => ({
            name: grant.name,
            isGranted: grant.isGranted,
          }))
        )
        .flat()

      const requestPayload: UpdatePermissionsDto = {
        permissions: payload,
      }

      await permissionsUpdate({
        query: {
          providerName: entityType === 'role' ? PermissionProvider.R : PermissionProvider.U,
          providerKey: entityType === 'user' && userExists.data?.id ? userExists.data.id : entityId,
        },
        body: requestPayload,
      })

      toast('Permissions saved', {
        description: `The permissions of ${entityId} are up to date.`,
        intent: 'success',
      })

      queryClient.invalidateQueries({
        queryKey: [entityType === 'role' ? PermissionProvider.R : PermissionProvider.U],
      })

      setHasChanges(false)
      setSavedGrants(snapshotOf(permissionGroups))
      setChanges([])
    } catch (err: unknown) {
      console.error('Error updating permissions:', err)
      toast("Couldn't save the permissions", {
        description: 'Failed to update permissions. Please try again.',
        intent: 'danger',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    if (hasChanges) {
      if (confirm('You have unsaved changes. Are you sure you want to leave?')) {
        router.back()
      }
    } else {
      router.back()
    }
  }

  const totalPermissions = permissionGroups.reduce(
    (total, group) => total + (group.permissions?.length || 0),
    0
  )

  const grantedPermissions = permissionGroups.reduce(
    (total, group) => total + (group.permissions?.filter((p) => p.isGranted).length || 0),
    0
  )

  const entityLabel = entityType === 'role' ? 'Role' : 'User'

  const header = (
    <PageHeader
      icon={<ShieldCheck />}
      eyebrow="Identity"
      title={
        <>
          Permissions for <span className="text-gradient">{entityId}</span>
        </>
      }
      description={
        <>
          <Badge intent="primary" variant="outline" className="permissions-page__kind">
            {entityLabel}
          </Badge>{' '}
          Choose what this {entityType} can see and do. Nothing changes until you save.
        </>
      }
      actions={
        <Button intent="secondary" onClick={handleBack}>
          <ArrowLeft size={16} aria-hidden />
          Back
        </Button>
      }
    />
  )

  // Show loading state
  if (permissionsLoading || (entityType === 'user' && userExists.isLoading)) {
    return (
      <div className="permissions-page">
        {header}
        <div
          className="permissions-page__loading"
          aria-busy="true"
          aria-label="Loading permissions"
        >
          <div className="permissions-page__loading-overview">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton shape="text" className="permissions-page__skeleton-line" />
                </CardHeader>
                <CardContent className="stack stack--sm">
                  <Skeleton className="permissions-page__skeleton-value" />
                  <Skeleton shape="text" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardContent className="stack">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="permissions-page__skeleton-row">
                  <Skeleton className="permissions-page__skeleton-icon" />
                  <div className="stack stack--xs permissions-page__skeleton-grow">
                    <Skeleton shape="text" className="permissions-page__skeleton-line" />
                    <Skeleton shape="text" className="permissions-page__skeleton-short" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <span className="sr-only" role="status">
            Loading permissions…
          </span>
        </div>
      </div>
    )
  }

  // Show error if user doesn't exist
  if (entityType === 'user' && userExists.data === null && !userExists.isLoading) {
    return (
      <div className="permissions-page">
        {header}
        <Empty className="permissions-page__state">
          <EmptyMedia>
            <UserX size={22} aria-hidden />
          </EmptyMedia>
          <EmptyTitle asChild>
            <h2>User not found</h2>
          </EmptyTitle>
          <EmptyDescription>
            The user &quot;{entityId}&quot; does not exist in the system.
          </EmptyDescription>
          <EmptyActions>
            <Button intent="secondary" onClick={handleBack}>
              <ArrowLeft size={16} aria-hidden />
              Go back
            </Button>
          </EmptyActions>
        </Empty>
      </div>
    )
  }

  // Show error if permission management API is not available
  if (entityType === 'user' && userExists.data && !permissionsLoading && !data?.groups) {
    return (
      <div className="permissions-page">
        {header}
        <Alert intent="warning">
          <AlertTitle asChild>
            <h2>Permission management unavailable</h2>
          </AlertTitle>
          <AlertDescription>
            <p>The permission management system is currently unavailable. This might be due to:</p>
            <ul className="permissions-page__reasons">
              <li>Backend configuration issues</li>
              <li>Permission management module not enabled</li>
              <li>Insufficient permissions to view user permissions</li>
            </ul>
          </AlertDescription>
          <AlertActions>
            <Button size="sm" intent="secondary" onClick={handleBack}>
              <ArrowLeft size={14} aria-hidden />
              Go back
            </Button>
            <Button size="sm" onClick={() => window.location.reload()}>
              Try again
            </Button>
          </AlertActions>
        </Alert>
      </div>
    )
  }

  return (
    <div className="permissions-page">
      {header}

      <div className="permissions-page__layout">
        <PermissionPanel
          groups={filteredGroups}
          totalCount={totalPermissions}
          grantedCount={grantedPermissions}
          allGranted={hasAllGranted}
          onToggleAll={handleGrantAll}
          onToggle={handleToggle}
          locked={hasAdmin}
          search={searchTerm}
          onSearchChange={setSearchTerm}
          getLabel={(permission) => getTranslatedPermissionName(permission.name ?? '')}
          isPending={isPending}
          headingLevel={2}
        />

        <aside className="permissions-page__aside" aria-label="Change history">
          <PermissionChangeHistory
            changes={changes}
            onUndo={handleUndo}
            onReset={handleReset}
            canUndo={changes.length > 0 && !isLoading}
            canReset={hasChanges && !isLoading}
            getLabel={getTranslatedPermissionName}
          />
        </aside>
      </div>

      {/* Save bar, kept in view at the bottom of the screen */}
      <div className="permissions-page__bar glass" role="region" aria-label="Save changes">
        <p className="permissions-page__bar-status" role="status">
          {hasChanges ? (
            <>
              <span className="permissions-page__pulse" aria-hidden />
              <span>
                <strong>{pending.total}</strong>{' '}
                {pending.total === 1 ? 'unsaved change' : 'unsaved changes'}
                <span className="permissions-page__bar-detail">
                  {' '}
                  · {pending.granted} to grant, {pending.revoked} to revoke
                </span>
              </span>
            </>
          ) : (
            <>
              <CircleCheck size={16} aria-hidden className="permissions-page__saved-icon" />
              <span>No unsaved changes</span>
            </>
          )}
        </p>
        <div className="permissions-page__bar-actions">
          <Button intent="ghost" onClick={handleReset} disabled={isLoading || !hasChanges}>
            <RotateCcw size={16} aria-hidden />
            Reset
          </Button>
          <Button onClick={onSubmit} disabled={isLoading || !hasChanges}>
            {isLoading ? (
              <>
                <Spinner size="sm" label="Saving" />
                Saving…
              </>
            ) : (
              <>
                <Save size={16} aria-hidden />
                Save changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
