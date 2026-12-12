'use client'
import { profileUpdate, UpdateProfileDto } from '@/client'
import ErrorState from '@/components/shared/ErrorState'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useProfile } from '@/lib/hooks/useProfile'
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
  FieldLabel,
  Input,
  Separator,
  Skeleton,
  Spinner,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { IdCard } from 'lucide-react'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import './profile.css'

function ProfileFormSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading your profile">
      <CardHeader>
        <Skeleton shape="text" className="profile-form__skeleton-label" />
        <Skeleton shape="text" />
      </CardHeader>
      <CardContent className="form-grid form-grid--2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={i === 0 ? 'stack stack--sm form-grid__full' : 'stack stack--sm'}>
            <Skeleton shape="text" className="profile-form__skeleton-label" />
            <Skeleton className="profile-form__skeleton-input" />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export const ProfileSettings = () => {
  const { data, isLoading, isError } = useProfile()
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const queryClient = useQueryClient()
  const formId = useId()

  const onSubmit = async (data: UpdateProfileDto) => {
    try {
      await profileUpdate({
        body: data,
      })
      toast('Profile saved', {
        description: 'Your personal information has been updated.',
        intent: 'success',
      })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetProfile] })
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Profile not saved', {
          description: "Profile update wasn't successful. Please try again.",
          intent: 'danger',
        })
      }
    }
  }

  if (isLoading) return <ProfileFormSkeleton />
  if (isError)
    return (
      <ErrorState
        title="Your profile couldn't be loaded"
        description="Check your connection, then reload the page."
      />
    )

  return (
    <Card>
      <CardHeader>
        <CardTitle asChild>
          <h2 className="cluster">
            <IdCard size={18} aria-hidden className="profile-form__icon" />
            Personal information
          </h2>
        </CardTitle>
        <CardDescription>
          How you appear across the app, and how we reach you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id={formId} className="form-grid form-grid--2" onSubmit={handleSubmit(onSubmit)}>
          <Field required className="form-grid__full">
            <FieldLabel>User name</FieldLabel>
            <FieldControl>
              <Input
                type="text"
                defaultValue={data?.userName!}
                autoComplete="username"
                {...register('userName')}
              />
            </FieldControl>
            <FieldDescription>You sign in with this name.</FieldDescription>
          </Field>
          <Field required>
            <FieldLabel>First name</FieldLabel>
            <FieldControl>
              <Input
                type="text"
                defaultValue={data?.name!}
                autoComplete="given-name"
                {...register('name')}
              />
            </FieldControl>
          </Field>
          <Field required>
            <FieldLabel>Surname</FieldLabel>
            <FieldControl>
              <Input
                type="text"
                defaultValue={data?.surname!}
                autoComplete="family-name"
                {...register('surname')}
              />
            </FieldControl>
          </Field>
          <Field required>
            <FieldLabel>Email address</FieldLabel>
            <FieldControl>
              <Input
                type="email"
                defaultValue={data?.email!}
                autoComplete="email"
                {...register('email')}
              />
            </FieldControl>
          </Field>
          <Field required>
            <FieldLabel>Phone number</FieldLabel>
            <FieldControl>
              <Input
                type="tel"
                defaultValue={data?.phoneNumber!}
                autoComplete="tel"
                {...register('phoneNumber')}
              />
            </FieldControl>
          </Field>
        </form>
      </CardContent>
      <Separator />
      <CardFooter>
        <Button type="submit" form={formId} disabled={isSubmitting}>
          {isSubmitting && <Spinner size="sm" label="Saving profile" />}
          {isSubmitting ? 'Saving…' : 'Save changes'}
        </Button>
      </CardFooter>
    </Card>
  )
}
