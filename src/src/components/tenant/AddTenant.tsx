'use client'
import { TenantCreateDto, tenantCreate } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import {
  Button,
  Dialog,
  DialogBody,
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
  PasswordInput,
  Spinner,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'

export const AddTenant = () => {
  const { can } = useGrantedPolicies()
  const [open, setOpen] = useState(false)
  const formId = useId()

  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const queryClient = useQueryClient()

  const onSubmit = async (data: unknown) => {
    const newTenant = data as TenantCreateDto
    try {
      await tenantCreate({
        body: newTenant,
      })
      toast('Tenant created', {
        description: `"${newTenant.name}" is ready. Its admin can sign in now.`,
        intent: 'success',
      })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetTenants] })
      setOpen(false)
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Tenant not created', {
          description: "Tenant creation wasn't successful. Please try again.",
          intent: 'danger',
        })
      }
    }
  }

  if (!can(Permissions.TENANTS_CREATE)) return null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus size={16} aria-hidden />
          New tenant
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a tenant</DialogTitle>
          <DialogDescription>
            A tenant is an isolated customer space with its own admin account.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id={formId} className="form-grid" onSubmit={handleSubmit(onSubmit)}>
            <Field required>
              <FieldLabel>Tenant name</FieldLabel>
              <FieldControl>
                <Input {...register('name')} placeholder="Acme Corporation" autoComplete="off" />
              </FieldControl>
            </Field>
            <Field required>
              <FieldLabel>Admin email address</FieldLabel>
              <FieldControl>
                <Input
                  type="email"
                  {...register('adminEmailAddress')}
                  placeholder="admin@acme.com"
                  autoComplete="off"
                />
              </FieldControl>
            </Field>
            <Field required>
              <FieldLabel>Admin password</FieldLabel>
              <FieldControl>
                <PasswordInput {...register('adminPassword')} autoComplete="new-password" />
              </FieldControl>
              <FieldDescription>The tenant admin signs in with this password.</FieldDescription>
            </Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={isSubmitting}>
            {isSubmitting && <Spinner size="sm" label="Creating tenant" />}
            {isSubmitting ? 'Creating…' : 'Create tenant'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
