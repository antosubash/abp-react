'use client'
import { ProfileChangePasswordData, profileChangePassword } from '@/client'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  PasswordInput,
  Separator,
  Spinner,
  toast,
} from '@nuvui/react'
import { CircleCheck, KeyRound } from 'lucide-react'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import './profile.css'

export const ChangePassword = () => {
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const formId = useId()
  const [password, setPassword] = useState<{
    newPassword: string
    confirmNewPassword: string
  }>({
    newPassword: '',
    confirmNewPassword: '',
  })

  const onSubmit = async (data: unknown) => {
    if (shouldDisabled()) {
      toast('Passwords don’t match', {
        description: 'Please check New password and Confirm new password.',
        intent: 'danger',
      })
      return
    }
    try {
      const requestBody = data as ProfileChangePasswordData
      await profileChangePassword(requestBody)
      toast('Password changed', {
        description: 'Use your new password the next time you sign in.',
        intent: 'success',
      })
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Password not changed', {
          description: "Password update wasn't successful. Check your current password.",
          intent: 'danger',
        })
      }
    }
  }
  const shouldDisabled = () => {
    if (!password.newPassword.trim() || !password.confirmNewPassword.trim()) {
      return true
    } else if (password.newPassword.trim() !== password.confirmNewPassword.trim()) {
      return true
    }

    return false
  }

  const confirmed = password.confirmNewPassword.trim()
  const mismatch = confirmed !== '' && password.newPassword.trim() !== confirmed
  const matches = confirmed !== '' && !mismatch

  return (
    <Card>
      <CardHeader>
        <CardTitle asChild>
          <h2 className="cluster">
            <KeyRound size={18} aria-hidden className="profile-form__icon" />
            Password
          </h2>
        </CardTitle>
        <CardDescription>
          Enter your current password, then choose a new one you don&apos;t use anywhere else.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id={formId} className="form-grid form-grid--2" onSubmit={handleSubmit(onSubmit)}>
          <Field required className="form-grid__full">
            <FieldLabel>Current password</FieldLabel>
            <FieldControl>
              <PasswordInput {...register('currentPassword')} autoComplete="current-password" />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>New password</FieldLabel>
            <FieldControl>
              <PasswordInput
                {...register('newPassword')}
                autoComplete="new-password"
                onChange={(e) =>
                  setPassword({
                    ...password,
                    newPassword: e.target.value,
                  })
                }
              />
            </FieldControl>
            <FieldDescription>Mix upper and lower case letters, digits and symbols.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Confirm new password</FieldLabel>
            <FieldControl>
              <PasswordInput
                {...register('confirmNewPassword')}
                autoComplete="new-password"
                onChange={(e) => {
                  setPassword({
                    ...password,
                    confirmNewPassword: e.target.value,
                  })
                }}
              />
            </FieldControl>
            {matches && (
              <FieldDescription>
                <span className="profile-form__match">
                  <CircleCheck size={14} aria-hidden />
                  Passwords match
                </span>
              </FieldDescription>
            )}
            <FieldError aria-live="polite">{mismatch ? 'The passwords don’t match yet.' : ''}</FieldError>
          </Field>
        </form>
      </CardContent>
      <Separator />
      <CardFooter>
        <Button type="submit" form={formId} disabled={isSubmitting}>
          {isSubmitting && <Spinner size="sm" label="Updating password" />}
          {isSubmitting ? 'Updating…' : 'Update password'}
        </Button>
      </CardFooter>
    </Card>
  )
}
