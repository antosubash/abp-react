'use client'
import { IdentityUserCreateDto, userCreate } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import {
  Button,
  CheckboxCard,
  ChoiceCardDescription,
  ChoiceCardTitle,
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
import { UserPlus } from 'lucide-react'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import './user-dialogs.css'

export type AddUserProps = {}

export const AddUser = ({}: AddUserProps) => {
  const { can } = useGrantedPolicies()
  const [open, setOpen] = useState(false)
  const [isActive, setIsActive] = useState(true)
  const [lockoutEnabled, setLockoutEnabled] = useState(true)
  const queryClient = useQueryClient()
  const formId = useId()
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()
  const onSubmit = async (data: any) => {
    const user = data as IdentityUserCreateDto
    user.isActive = isActive
    user.lockoutEnabled = lockoutEnabled

    try {
      await userCreate({
        body: user,
      })
      toast('User created', {
        description: 'User Created Successfully',
        intent: 'success',
      })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetUsers] })
      setOpen(false)
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast("Couldn't create the user", {
          description: "User creation wasn't successful.",
          intent: 'danger',
        })
      }
    }
  }

  if (!can(Permissions.USERS_CREATE)) return null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus size={16} aria-hidden />
          New user
        </Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Create a new user</DialogTitle>
          <DialogDescription>
            Set up their sign-in details. You can assign roles once the user exists.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id={formId} onSubmit={handleSubmit(onSubmit)} className="form-grid form-grid--2">
            <Field required>
              <FieldLabel>Username</FieldLabel>
              <FieldControl>
                <Input autoComplete="off" {...register('username')} />
              </FieldControl>
            </Field>
            <Field required>
              <FieldLabel>Password</FieldLabel>
              <FieldControl>
                <PasswordInput autoComplete="new-password" {...register('password')} />
              </FieldControl>
            </Field>
            <Field>
              <FieldLabel>First name</FieldLabel>
              <FieldControl>
                <Input autoComplete="off" {...register('name')} />
              </FieldControl>
            </Field>
            <Field>
              <FieldLabel>Surname</FieldLabel>
              <FieldControl>
                <Input autoComplete="off" {...register('surname')} />
              </FieldControl>
            </Field>
            <Field required>
              <FieldLabel>Email address</FieldLabel>
              <FieldControl>
                <Input type="email" autoComplete="off" {...register('email')} />
              </FieldControl>
            </Field>
            <Field>
              <FieldLabel>Phone number</FieldLabel>
              <FieldControl>
                <Input type="tel" autoComplete="off" {...register('phoneNumber')} />
              </FieldControl>
              <FieldDescription>Optional.</FieldDescription>
            </Field>
            <fieldset className="user-dialog__options form-grid__full">
              <legend className="user-dialog__legend">Account</legend>
              <CheckboxCard
                name="isActive"
                checked={isActive}
                onCheckedChange={(checked) => setIsActive(!!checked.valueOf())}
                indicator="end"
              >
                <ChoiceCardTitle>Active</ChoiceCardTitle>
                <ChoiceCardDescription>The user can sign in right away.</ChoiceCardDescription>
              </CheckboxCard>
              <CheckboxCard
                name="lockoutEnabled"
                checked={lockoutEnabled}
                onCheckedChange={(checked) => setLockoutEnabled(!!checked.valueOf())}
                indicator="end"
              >
                <ChoiceCardTitle>Lockout protection</ChoiceCardTitle>
                <ChoiceCardDescription>
                  Lock account after failed login attempts.
                </ChoiceCardDescription>
              </CheckboxCard>
            </fieldset>
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={isSubmitting}>
            {isSubmitting && <Spinner size="sm" label="Creating" />}
            {isSubmitting ? 'Creating…' : 'Create user'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
