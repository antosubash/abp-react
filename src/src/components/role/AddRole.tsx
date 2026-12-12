'use client'
import { IdentityRoleCreateDto, roleCreate } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
  Input,
  Spinner,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { RoleFlags } from './RoleFlags'
import './role-dialogs.css'

export type AddUserProps = {}

export const AddRole = ({}: AddUserProps) => {
  const { can } = useGrantedPolicies()
  const [open, setOpen] = useState(false)
  const [isDefault, setIsDefault] = useState(false)
  const [isPublic, setIsPublic] = useState(false)
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const queryClient = useQueryClient()
  const onSubmit = async (data: any) => {
    const newRole = data as IdentityRoleCreateDto
    newRole.isDefault = isDefault
    newRole.isPublic = isPublic

    try {
      await roleCreate({
        body: newRole,
      })
      toast('Role created', {
        description: 'Role Created Successfully',
        intent: 'success',
      })
      await queryClient.invalidateQueries({ queryKey: [QueryNames.GetRoles] })
      setOpen(false)
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast("Couldn't create the role", {
          description: "Role creation wasn't successful.",
          intent: 'danger',
        })
      }
    }
  }

  if (!can(Permissions.ROLES_CREATE)) return null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus size={16} aria-hidden />
          New role
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="role-dialog__form">
          <DialogHeader>
            <DialogTitle>Create a new role</DialogTitle>
            <DialogDescription>
              Name the role now. Pick its permissions afterwards from the roles list.
            </DialogDescription>
          </DialogHeader>
          <div className="form-grid form-grid--2">
            <Field required className="form-grid__full">
              <FieldLabel>Role name</FieldLabel>
              <FieldControl>
                <Input autoComplete="off" {...register('name')} />
              </FieldControl>
              <FieldDescription>For example “editor” or “support”.</FieldDescription>
            </Field>
            <RoleFlags
              isDefault={isDefault}
              isPublic={isPublic}
              onDefaultChange={setIsDefault}
              onPublicChange={setIsPublic}
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Spinner size="sm" label="Creating" />}
              {isSubmitting ? 'Creating…' : 'Create role'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
