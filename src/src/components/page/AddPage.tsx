'use client'
import { CreatePageInputDto, pageAdminCreate } from '@/client'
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
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Textarea,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import './page-admin.css'

export type AddPageProps = {
  onDismiss?: () => void
}

export const AddPage = ({ onDismiss }: AddPageProps) => {
  const { can } = useGrantedPolicies()
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const {
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<CreatePageInputDto>()

  const onSubmit = async (data: CreatePageInputDto) => {
    try {
      await pageAdminCreate({
        body: data,
      })
      toast('Page created', { description: 'Page Created Successfully', intent: 'success' })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetPages] })
      setOpen(false)
      reset()
      onDismiss?.()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Failed', {
          description: "Page creation wasn't successful.",
          intent: 'danger',
        })
      }
    }
  }

  return (
    <section className="page-admin">
      <Dialog open={open} onOpenChange={setOpen}>
        <div className="cluster cluster--between">
          <h3 className="page-admin__title truncate">Page Management</h3>
          {can(Permissions.CMSKIT_PAGES_CREATE) && (
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} aria-hidden />
              Create New Page
            </Button>
          )}
        </div>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>Create a New Page</DialogTitle>
            <DialogDescription>
              Start with the basics. You can build the layout visually afterwards.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <form
              id="add-page-form"
              noValidate
              className="form-grid form-grid--2"
              onSubmit={handleSubmit(onSubmit)}
            >
              <Field required>
                <FieldLabel>Title</FieldLabel>
                <FieldControl>
                  <Input
                    {...register('title', { required: 'Title is required' })}
                    placeholder="Page title"
                  />
                </FieldControl>
                <FieldError>{errors.title?.message}</FieldError>
              </Field>

              <Field required className="page-admin__code">
                <FieldLabel>Slug</FieldLabel>
                <FieldControl>
                  <Input
                    {...register('slug', { required: 'Slug is required' })}
                    placeholder="page-slug"
                  />
                </FieldControl>
                <FieldError>{errors.slug?.message}</FieldError>
              </Field>

              <Field className="form-grid__full">
                <FieldLabel>Layout Name</FieldLabel>
                <FieldControl>
                  <Input {...register('layoutName')} placeholder="Layout name (optional)" />
                </FieldControl>
              </Field>

              <Field className="form-grid__full page-admin__code">
                <FieldLabel>Content</FieldLabel>
                <FieldControl>
                  <Textarea
                    {...register('content')}
                    placeholder="Page content (HTML)"
                    rows={8}
                  />
                </FieldControl>
              </Field>

              <Field className="page-admin__code">
                <FieldLabel>Script</FieldLabel>
                <FieldControl>
                  <Textarea
                    {...register('script')}
                    placeholder="JavaScript code (optional)"
                    rows={4}
                  />
                </FieldControl>
                <FieldDescription>Optional custom JavaScript.</FieldDescription>
              </Field>

              <Field className="page-admin__code">
                <FieldLabel>Style</FieldLabel>
                <FieldControl>
                  <Textarea
                    {...register('style')}
                    placeholder="CSS styles (optional)"
                    rows={4}
                  />
                </FieldControl>
                <FieldDescription>Applied on this page only.</FieldDescription>
              </Field>
            </form>
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit" form="add-page-form">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
