'use client'
import { emailSettingsSendTestEmail, SendTestEmailInput } from '@/client'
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
  FieldLabel,
  Input,
  Spinner,
  Textarea,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'

export type TestEmailProps = {
  onDismiss: () => void
}

export const TestEmail = ({ onDismiss }: TestEmailProps) => {
  const [open, setOpen] = useState(false)
  const formId = useId()

  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const queryClient = useQueryClient()

  useEffect(() => {
    setOpen(true)
  }, [])

  const onSubmit = async (data: unknown) => {
    try {
      const payload = data as SendTestEmailInput
      await emailSettingsSendTestEmail({
        body: payload,
      })
      toast('Test email sent', {
        description: `Check the inbox of ${payload.targetEmailAddress}.`,
        intent: 'success',
      })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetRoles] })
      onCloseEvent()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Test email not sent', {
          description: "The test email couldn't be sent. Check the SMTP settings.",
          intent: 'danger',
        })
      }
    }
  }

  const onCloseEvent = () => {
    setOpen(false)
    onDismiss()
  }

  return (
    <Dialog open={open} onOpenChange={onCloseEvent}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Send a test email</DialogTitle>
          <DialogDescription>
            Sends one email with the saved settings, so you can check that delivery works.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id={formId} className="form-grid form-grid--2" onSubmit={handleSubmit(onSubmit)}>
            <Field required>
              <FieldLabel>From</FieldLabel>
              <FieldControl>
                <Input
                  type="email"
                  {...register('senderEmailAddress')}
                  placeholder="noreply@acme.com"
                />
              </FieldControl>
            </Field>
            <Field required>
              <FieldLabel>To</FieldLabel>
              <FieldControl>
                <Input
                  type="email"
                  {...register('targetEmailAddress')}
                  placeholder="you@acme.com"
                />
              </FieldControl>
            </Field>
            <Field required className="form-grid__full">
              <FieldLabel>Subject</FieldLabel>
              <FieldControl>
                <Input {...register('subject')} placeholder="Testing our email settings" />
              </FieldControl>
            </Field>
            <Field className="form-grid__full">
              <FieldLabel>Body</FieldLabel>
              <FieldControl>
                <Textarea
                  rows={5}
                  placeholder="If you can read this, email works."
                  {...register('body')}
                />
              </FieldControl>
            </Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="secondary">Close</Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={isSubmitting}>
            {isSubmitting ? (
              <Spinner size="sm" label="Sending test email" />
            ) : (
              <Send size={16} aria-hidden />
            )}
            {isSubmitting ? 'Sending…' : 'Send test email'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
