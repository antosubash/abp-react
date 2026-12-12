'use client'
import { commentPublicUpdate, CommentWithAuthorDto, UpdateCommentInput } from '@/client'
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
  FieldLabel,
  Spinner,
  Textarea,
  toast,
} from '@nuvui/react'
import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'

type CommentEditProps = {
  commentDto: CommentWithAuthorDto
  commentId: string
  onDismiss: () => void
}
export const CommentEdit = ({ commentDto, commentId, onDismiss }: CommentEditProps) => {
  const [open, setOpen] = useState(false)
  const formId = useId()
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()

  const onSubmit = async (data: unknown) => {
    const comment = data as UpdateCommentInput
    try {
      await commentPublicUpdate({
        path: { id: commentId },
        body: comment,
      })
      toast('Comment updated', {
        description: 'The new text is live.',
        intent: 'success',
      })
      onCloseEvent()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Comment not updated', {
          description: "Comment update wasn't successful. Please try again.",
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

  const author = commentDto.author?.name || commentDto.author?.userName

  return (
    <Dialog open={open} onOpenChange={onCloseEvent}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit comment</DialogTitle>
          <DialogDescription>
            {author ? `Written by ${author}. ` : ''}Edits show for everyone straight away.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id={formId} onSubmit={handleSubmit(onSubmit)}>
            <Field required>
              <FieldLabel>Comment</FieldLabel>
              <FieldControl>
                <Textarea
                  placeholder="Comment text"
                  defaultValue={commentDto.text ?? ''}
                  {...register('text')}
                  rows={5}
                />
              </FieldControl>
            </Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={isSubmitting}>
            {isSubmitting && <Spinner size="sm" label="Saving comment" />}
            {isSubmitting ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
