'use client'
import { IdentityRoleUpdateDto, roleUpdate } from '@/client'
import { USER_ROLE } from '@/lib/utils'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
  Input,
  Spinner,
  toast,
} from '@nuvui/react'
import { Shield } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { RoleFlags } from './RoleFlags'
import './role-dialogs.css'

type RoleEditProps = {
  roleDto: IdentityRoleUpdateDto
  roleId: string
  onDismiss: () => void
}
export const RoleEdit = ({ roleDto, roleId, onDismiss }: RoleEditProps) => {
  const [open, setOpen] = useState(false)
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const [isDefault, setIsDefault] = useState(roleDto.isDefault)
  const [isPublic, setIsPublic] = useState(roleDto.isPublic)
  const isAdminRole = roleDto.name.includes(USER_ROLE.ADMIN)

  const onSubmit = async (data: unknown) => {
    const role = data as IdentityRoleUpdateDto
    role.isDefault = isDefault
    role.isPublic = isPublic
    try {
      await roleUpdate({
        body: { ...roleDto, ...role },
        path: { id: roleId },
      })
      toast('Role updated', {
        description: 'Role Updated Successfully',
        intent: 'success',
      })
      onCloseEvent()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast("Couldn't update the role", {
          description: "Role update wasn't successful.",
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

  return (
    <Dialog open={open} onOpenChange={onCloseEvent}>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="role-dialog__form">
          <DialogHeader>
            <DialogTitle className="role-dialog__title">
              <span className="role-dialog__title-icon" aria-hidden="true">
                <Shield size={18} />
              </span>
              <span className="truncate">Edit role “{roleDto.name}”</span>
            </DialogTitle>
            <DialogDescription>
              Rename the role or change how it&apos;s handed out.
            </DialogDescription>
          </DialogHeader>
          <div className="form-grid form-grid--2">
            <Field required disabled={isAdminRole} className="form-grid__full">
              <FieldLabel>Role name</FieldLabel>
              <FieldControl>
                <Input autoComplete="off" defaultValue={roleDto.name ?? ''} {...register('name')} />
              </FieldControl>
              {isAdminRole && (
                <FieldDescription>The admin role can&apos;t be renamed.</FieldDescription>
              )}
            </Field>
            <RoleFlags
              isDefault={isDefault}
              isPublic={isPublic}
              onDefaultChange={setIsDefault}
              onPublicChange={setIsPublic}
            />
          </div>
          <DialogFooter>
            <Button intent="secondary" onClick={onCloseEvent}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Spinner size="sm" label="Saving" />}
              {isSubmitting ? 'Saving…' : 'Save role'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
