'use client'
import { pageAdminUpdate, UpdatePageInputDto, VoloCmsKitAdminPagesPageDto } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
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
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import './page-admin.css'

export type PageEditProps = {
  pageId: string
  pageDto: VoloCmsKitAdminPagesPageDto
  onDismiss?: () => void
}

export const PageEdit = ({ pageId, pageDto, onDismiss }: PageEditProps) => {
  const queryClient = useQueryClient()
  const {
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<UpdatePageInputDto>()

  useEffect(() => {
    if (pageDto) {
      reset({
        title: pageDto.title || '',
        slug: pageDto.slug || '',
        layoutName: pageDto.layoutName,
        content: pageDto.content,
        script: pageDto.script,
        style: pageDto.style,
        concurrencyStamp: pageDto.concurrencyStamp,
      })
    }
  }, [pageDto, reset])

  const onSubmit = async (data: UpdatePageInputDto) => {
    try {
      await pageAdminUpdate({
        path: { id: pageId },
        body: data,
      })
      toast('Page updated', { description: 'Page Updated Successfully', intent: 'success' })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetPages] })
      onDismiss?.()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Failed', {
          description: "Page update wasn't successful.",
          intent: 'danger',
        })
      }
    }
  }

  return (
    <Dialog open={true} onOpenChange={() => onDismiss?.()}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Edit Page</DialogTitle>
          <DialogDescription>
            Editing <strong>{pageDto?.title || 'this page'}</strong>
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form
            id="page-edit-form"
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
                <Textarea {...register('content')} placeholder="Page content (HTML)" rows={8} />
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
                <Textarea {...register('style')} placeholder="CSS styles (optional)" rows={4} />
              </FieldControl>
              <FieldDescription>Applied on this page only.</FieldDescription>
            </Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit" form="page-edit-form">
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
