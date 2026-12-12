'use client'
import { TenantUpdateDto, tenantAddHost, tenantUpdate } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import {
  Button,
  Checkbox,
  Dialog,
  DialogBody,
  DialogClose,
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
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import './tenant.css'

export type TenantExtraProperties = {
  Host?: string
}

export type TenantEditProps = {
  tenantDto: TenantUpdateDto & { extraProperties?: TenantExtraProperties }
  tenantId: string
  onDismiss: () => void
}

export const TenantEdit = ({ tenantDto, tenantId, onDismiss }: TenantEditProps) => {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const formId = useId()

  const [enableHost, setEnableHost] = useState(false)
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()

  useEffect(() => {
    if (tenantDto.extraProperties?.Host) {
      setEnableHost(true)
    }
  }, [tenantDto, tenantDto?.extraProperties?.Host])

  const onCloseEvent = () => {
    setOpen(false)
    onDismiss()
  }

  const onSubmit = async (dto: unknown) => {
    const tenant = dto as TenantUpdateDto & { host?: string }

    try {
      await tenantUpdate({
        body: tenant,
        path: { id: tenantId },
      })
      if (enableHost && tenant?.host) {
        await tenantAddHost({
          query: {
            Host: tenant.host,
            Id: tenantId,
          },
        })
      }
      toast('Tenant updated', {
        description: 'Tenant information was saved.',
        intent: 'success',
      })
      onCloseEvent()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Tenant not updated', {
          description: "Tenant update wasn't successful. Please try again.",
          intent: 'danger',
        })
      }
    }
  }

  useEffect(() => {
    setOpen(true)
    return () => {
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetTenants] })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Dialog open={open} onOpenChange={onCloseEvent}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit tenant</DialogTitle>
          <DialogDescription>Rename the tenant or give it its own host name.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id={formId} className="form-grid" onSubmit={handleSubmit(onSubmit)}>
            <Field required>
              <FieldLabel>Tenant name</FieldLabel>
              <FieldControl>
                <Input
                  placeholder="Acme Corporation"
                  defaultValue={tenantDto.name ?? ''}
                  autoComplete="off"
                  {...register('name')}
                />
              </FieldControl>
            </Field>
            <Field orientation="horizontal" className="tenant-edit__option">
              <FieldControl>
                <Checkbox
                  name="enableHost"
                  checked={enableHost}
                  onCheckedChange={(checked) => setEnableHost(checked === true)}
                />
              </FieldControl>
              <FieldLabel>Use a custom host</FieldLabel>
              <FieldDescription>
                Visitors reach this tenant at its own domain, such as acme.example.com.
              </FieldDescription>
            </Field>
            {enableHost && (
              <Field required>
                <FieldLabel>Host name</FieldLabel>
                <FieldControl>
                  <Input
                    {...register('host')}
                    placeholder="acme.example.com"
                    defaultValue={tenantDto.extraProperties?.Host ?? ''}
                    autoComplete="off"
                  />
                </FieldControl>
              </Field>
            )}
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={isSubmitting}>
            {isSubmitting && <Spinner size="sm" label="Saving tenant" />}
            {isSubmitting ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
