'use client'

import { Save, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  IdentityRoleUpdateDto,
  IdentityUserUpdateDto,
  PermissionGroupDto,
  UpdatePermissionsDto,
  permissionsUpdate,
} from '@/client'
import { usePermissions } from '@/lib/hooks/usePermissions'
import { useUserRoles } from '@/lib/hooks/useUserRoles'
import { PermissionProvider, USER_ROLE } from '@/lib/utils'
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Spinner,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { PermissionPanel } from './PermissionPanel'
import './enhanced-permission-dialog.css'

interface EnhancedPermissionDialogProps {
  entity: IdentityRoleUpdateDto | IdentityUserUpdateDto
  entityType: 'role' | 'user'
  onDismiss: () => void
}

export const EnhancedPermissionDialog = ({
  entity,
  entityType,
  onDismiss,
}: EnhancedPermissionDialogProps) => {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [hasAllGranted, setHasAllGranted] = useState(false)
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroupDto[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  const queryClient = useQueryClient()

  const userId = entityType === 'user' ? (entity as IdentityUserUpdateDto).userName : ''
  const userRoles = useUserRoles({ userId })

  const { data, isLoading: permissionsLoading } = usePermissions(
    entityType === 'role' ? PermissionProvider.R : PermissionProvider.U,
    entityType === 'role' ? (entity as IdentityRoleUpdateDto).name : userId!
  )

  useEffect(() => {
    setOpen(true)
    return () => {
      queryClient.invalidateQueries({
        queryKey: [entityType === 'role' ? PermissionProvider.R : PermissionProvider.U],
      })
    }
  }, [entityType, queryClient])

  useEffect(() => {
    if (data?.groups) {
      setPermissionGroups([...data.groups])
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

  const hasAdmin = useMemo(() => {
    if (entityType === 'role') {
      return (entity as IdentityRoleUpdateDto).name.includes(USER_ROLE.ADMIN)
    } else {
      return userRoles?.data?.items?.some((role) => role.name?.includes(USER_ROLE.ADMIN)) || false
    }
  }, [entity, entityType, userRoles])

  const filteredGroups = useMemo(() => {
    if (!searchTerm) return permissionGroups

    return permissionGroups
      .map((group) => ({
        ...group,
        permissions: group.permissions?.filter(
          (permission) =>
            permission.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            permission.name?.toLowerCase().includes(searchTerm.toLowerCase())
        ),
      }))
      .filter((group) => group.permissions && group.permissions.length > 0)
  }, [permissionGroups, searchTerm])

  const handlePermissionChange = useCallback(() => {
    setHasChanges(true)
  }, [])

  const handleGrantAll = useCallback(() => {
    setHasAllGranted((prev) => {
      const newValue = !prev
      setPermissionGroups((groups) =>
        groups.map((group) => ({
          ...group,
          permissions: group.permissions?.map((permission) => ({
            ...permission,
            isGranted: newValue,
          })),
        }))
      )
      setHasChanges(true)
      return newValue
    })
  }, [])

  const onCloseEvent = useCallback(() => {
    if (hasChanges) {
      if (confirm('You have unsaved changes. Are you sure you want to close?')) {
        setOpen(false)
        onDismiss()
      }
    } else {
      setOpen(false)
      onDismiss()
    }
  }, [hasChanges, onDismiss])

  const onSubmit = useCallback(
    async (e: React.SyntheticEvent) => {
      e.preventDefault()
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
            providerKey: entityType === 'role' ? PermissionProvider.R : PermissionProvider.U,
            providerName: entityType === 'role' ? (entity as IdentityRoleUpdateDto).name : userId!,
          },
          body: requestPayload,
        })

        toast('Permissions saved', {
          description: 'Permissions updated successfully',
          intent: 'success',
        })

        queryClient.invalidateQueries({
          queryKey: [entityType === 'role' ? PermissionProvider.R : PermissionProvider.U],
        })

        setHasChanges(false)
        onCloseEvent()
      } catch (err: unknown) {
        toast("Couldn't save the permissions", {
          description: 'Failed to update permissions. Please try again.',
          intent: 'danger',
        })
      } finally {
        setIsLoading(false)
      }
    },
    [permissionGroups, entityType, entity, userId, queryClient, onCloseEvent]
  )

  const entityName =
    entityType === 'role'
      ? (entity as IdentityRoleUpdateDto).name
      : (entity as IdentityUserUpdateDto).userName

  const totalPermissions = permissionGroups.reduce(
    (total, group) => total + (group.permissions?.length || 0),
    0
  )

  const grantedPermissions = permissionGroups.reduce(
    (total, group) => total + (group.permissions?.filter((p) => p.isGranted).length || 0),
    0
  )

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCloseEvent()
      }}
    >
      <DialogContent size="lg" className="permission-dialog">
        <DialogHeader>
          <DialogTitle className="permission-dialog__title">
            <span className="permission-dialog__icon" aria-hidden>
              <ShieldCheck size={18} />
            </span>
            {permissionsLoading ? 'Loading permissions…' : `Permissions for ${entityName}`}
          </DialogTitle>
          <DialogDescription>
            Manage permissions for {entityType === 'role' ? 'role' : 'user'}: {entityName}
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          {permissionsLoading ? (
            <div className="permission-dialog__loading" role="status">
              <Spinner size="lg" label="Loading permissions" />
            </div>
          ) : (
            <PermissionPanel
              groups={filteredGroups}
              totalCount={totalPermissions}
              grantedCount={grantedPermissions}
              allGranted={hasAllGranted}
              onToggleAll={handleGrantAll}
              onToggle={(permission) => {
                permission.isGranted = !permission.isGranted
                setPermissionGroups([...permissionGroups])
                handlePermissionChange()
              }}
              locked={hasAdmin}
              search={searchTerm}
              onSearchChange={setSearchTerm}
              getLabel={(permission) => permission.displayName || permission.name || ''}
              headingLevel={3}
            />
          )}
        </DialogBody>

        {!permissionsLoading && (
          <DialogFooter className="permission-dialog__footer">
            <p className="permission-dialog__status" role="status">
              {hasChanges && (
                <>
                  <TriangleAlert size={16} aria-hidden />
                  Unsaved changes
                </>
              )}
            </p>
            <Button intent="secondary" onClick={onCloseEvent} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" onClick={onSubmit} disabled={isLoading || !hasChanges}>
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
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
