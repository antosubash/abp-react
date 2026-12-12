'use client'
import { IdentityRoleDto, IdentityUserUpdateDto, userUpdate } from '@/client'
import { useAssignableRoles } from '@/lib/hooks/useAssignableRoles'
import { useUserRoles } from '@/lib/hooks/useUserRoles'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CheckboxCard,
  ChoiceCardDescription,
  ChoiceCardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldControl,
  FieldLabel,
  Input,
  Skeleton,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@nuvui/react'
import { Shield, UserRound } from 'lucide-react'
import { MouseEvent, useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import './user-dialogs.css'
import { initialsOf } from './user-utils'

const TABS_NAME = {
  USERS_EDIT: 'user_edit',
  USERS_ROLE_ASSIGN: 'user_role_assign',
}

type RoleType = {
  name: string
  id: string
}

type UserEditProps = {
  userDto: IdentityUserUpdateDto
  userId: string
  onDismiss: () => void
}
export const UserEdit = ({ userDto, userId, onDismiss }: UserEditProps) => {
  const [open, setOpen] = useState(false)
  const [savingRoles, setSavingRoles] = useState(false)
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const [roles, setRoles] = useState<RoleType[]>([])
  const userRole = useUserRoles({ userId })
  const assignableRoles = useAssignableRoles()

  const onSubmit = async (data: unknown) => {
    const user = data as IdentityUserUpdateDto
    try {
      await userUpdate({
        path: { id: userId },
        body: { ...userDto, ...user },
      })
      toast('User updated', {
        description: 'User Updated Successfully',
        intent: 'success',
      })
      onCloseEvent()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast("Couldn't update the user", {
          description: "User update wasn't successful.",
          intent: 'danger',
        })
      }
    }
  }

  const onCloseEvent = () => {
    setOpen(false)
    onDismiss()
  }

  useEffect(() => {
    setOpen(true)
  }, [])

  useEffect(() => {
    if (userRole.data?.items) {
      const temp: RoleType[] = []
      userRole.data.items.forEach((r) => {
        temp.push({ name: r.name!, id: r.id! })
      })
      setRoles(temp)
    }
  }, [userRole.data?.items])

  const onRoleAssignEvent = useCallback(
    (role: IdentityRoleDto) => {
      const hasAssignedRoleExistAlready = roles.findIndex((r) => role.id === r.id)

      if (hasAssignedRoleExistAlready !== -1) {
        roles.splice(hasAssignedRoleExistAlready, 1)
        setRoles([...roles])
      } else {
        roles.push({ name: role.name!, id: role.id! })
        setRoles([...roles])
      }
    },
    [roles]
  )

  const onRoleAssignedSaveEvent = async (e: MouseEvent) => {
    e.preventDefault()
    const updateUserDto: IdentityUserUpdateDto = {
      ...userDto,
      roleNames: roles?.map((r) => r.name) ?? [],
    }
    setSavingRoles(true)
    try {
      await onSubmit(updateUserDto)
    } finally {
      setSavingRoles(false)
    }
  }

  const displayName = [userDto.name, userDto.surname].filter(Boolean).join(' ') || userDto.userName

  return (
    <Dialog open={open} onOpenChange={onCloseEvent}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle className="user-dialog__title">
            <Avatar size="sm">
              <AvatarFallback aria-hidden="true">{initialsOf(userDto)}</AvatarFallback>
            </Avatar>
            <span className="truncate">Edit {displayName}</span>
          </DialogTitle>
          <DialogDescription>
            Update the profile of @{userDto.userName} and the roles they hold.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue={TABS_NAME.USERS_EDIT} className="user-dialog__tabs">
          <TabsList aria-label="Edit user">
            <TabsTrigger value={TABS_NAME.USERS_EDIT}>
              <UserRound size={16} aria-hidden />
              Profile
            </TabsTrigger>
            <TabsTrigger value={TABS_NAME.USERS_ROLE_ASSIGN}>
              <Shield size={16} aria-hidden />
              Roles
              <Badge intent="primary" variant="outline">
                {roles.length}
              </Badge>
            </TabsTrigger>
          </TabsList>
          <TabsContent value={TABS_NAME.USERS_EDIT}>
            <form onSubmit={handleSubmit(onSubmit)} className="user-dialog__panel">
              <div className="form-grid form-grid--2">
                <Field required>
                  <FieldLabel>First name</FieldLabel>
                  <FieldControl>
                    <Input
                      autoComplete="off"
                      defaultValue={userDto.name ?? ''}
                      {...register('name')}
                    />
                  </FieldControl>
                </Field>
                <Field required>
                  <FieldLabel>Surname</FieldLabel>
                  <FieldControl>
                    <Input
                      autoComplete="off"
                      defaultValue={userDto.surname ?? ''}
                      {...register('surname')}
                    />
                  </FieldControl>
                </Field>
                <Field required>
                  <FieldLabel>Email address</FieldLabel>
                  <FieldControl>
                    <Input
                      autoComplete="off"
                      defaultValue={userDto.email ?? ''}
                      {...register('email')}
                    />
                  </FieldControl>
                </Field>
                <Field required>
                  <FieldLabel>Phone number</FieldLabel>
                  <FieldControl>
                    <Input
                      type="tel"
                      autoComplete="off"
                      defaultValue={userDto.phoneNumber ?? ''}
                      {...register('phoneNumber')}
                    />
                  </FieldControl>
                </Field>
              </div>

              <DialogFooter className="user-dialog__footer">
                <Button intent="secondary" onClick={onCloseEvent}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner size="sm" label="Saving" />}
                  {isSubmitting ? 'Saving…' : 'Save profile'}
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
          <TabsContent value={TABS_NAME.USERS_ROLE_ASSIGN} className="user-dialog__panel">
            {assignableRoles?.isLoading && (
              <div className="user-dialog__options" aria-busy="true" aria-label="Loading roles">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="user-dialog__role-skeleton" />
                ))}
              </div>
            )}
            {assignableRoles?.isError && (
              <Alert intent="danger">
                <AlertTitle>Couldn&apos;t load the roles</AlertTitle>
                <AlertDescription>
                  There was an error while fetching roles information for {userDto.userName}.
                </AlertDescription>
              </Alert>
            )}
            {!assignableRoles.isLoading && !assignableRoles.isError && (
              <fieldset className="user-dialog__options">
                <legend className="user-dialog__legend">Roles held by {userDto.userName}</legend>
                {assignableRoles?.data?.items?.map((r) => (
                  <CheckboxCard
                    key={r.id}
                    name={r.name!}
                    checked={!!roles?.find((l) => l.id === r.id)}
                    onCheckedChange={() => {
                      onRoleAssignEvent(r)
                    }}
                    indicator="end"
                    className="user-dialog__role-card"
                  >
                    <span className="user-dialog__role-head">
                      <span className="user-dialog__role-icon" aria-hidden="true">
                        <Shield size={16} />
                      </span>
                      <ChoiceCardTitle>{r.name}</ChoiceCardTitle>
                    </span>
                    {(r.isDefault || r.isPublic) && (
                      <ChoiceCardDescription>
                        {[r.isDefault && 'Default role', r.isPublic && 'Public']
                          .filter(Boolean)
                          .join(' · ')}
                      </ChoiceCardDescription>
                    )}
                  </CheckboxCard>
                ))}
              </fieldset>
            )}
            <DialogFooter className="user-dialog__footer">
              <Button intent="secondary" onClick={onCloseEvent}>
                Cancel
              </Button>
              <Button onClick={onRoleAssignedSaveEvent} disabled={savingRoles}>
                {savingRoles && <Spinner size="sm" label="Saving" />}
                {savingRoles ? 'Saving…' : 'Save roles'}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
