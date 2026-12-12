'use client'
import { EmailSettingsDto, EmailSettingsUpdateData, emailSettingsUpdate } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useEmailing } from '@/lib/hooks/useEmailing'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
  Input,
  PasswordInput,
  Separator,
  Skeleton,
  Spinner,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { Mail, Send } from 'lucide-react'
import { SyntheticEvent, useCallback, useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import './settings.css'
import { TestEmail } from './TestEmail'

function EmailingSkeleton() {
  return (
    <div className="stack stack--lg" aria-busy="true" aria-label="Loading email settings">
      {Array.from({ length: 2 }).map((_, section) => (
        <div key={section} className="form-grid form-grid--2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="stack stack--sm">
              <Skeleton shape="text" className="settings-card__skeleton-label" />
              <Skeleton className="settings-card__skeleton-input" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export const Emailing = () => {
  const { can } = useGrantedPolicies()
  const { data, isLoading } = useEmailing()
  const queryClient = useQueryClient()
  const [openTestEmail, setOpenTestEmail] = useState<boolean>(false)
  const formId = useId()
  const {
    handleSubmit,
    register,
    formState: { isSubmitting },
  } = useForm()

  const [emailSettingDto, setEmailSettingDto] = useState<EmailSettingsDto | undefined>(data)

  useEffect(() => {
    if (data) {
      setEmailSettingDto({ ...data })
    }
  }, [data])

  const onChangeEvent = useCallback(
    (e: SyntheticEvent) => {
      const { value, name } = e.target as HTMLInputElement

      setEmailSettingDto({ ...emailSettingDto, [name]: value })
    },
    [emailSettingDto]
  )

  const onSubmitEvent = async () => {
    try {
      await emailSettingsUpdate({
        ...emailSettingDto,
      } as EmailSettingsUpdateData)
      toast('Email settings saved', {
        description: 'Outgoing mail will use the new settings.',
        intent: 'success',
      })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetEmailing] })
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Email settings not saved', {
          description: "Email settings weren't saved. Please try again.",
          intent: 'danger',
        })
      }
    }
  }

  const canSave = can(Permissions.SETTINGS_EMAILING)

  return (
    <Card>
      {openTestEmail && <TestEmail onDismiss={() => setOpenTestEmail(false)} />}
      <CardHeader>
        <CardTitle asChild>
          <h2 className="cluster">
            <Mail size={18} aria-hidden className="settings-card__icon" />
            Emailing
          </h2>
        </CardTitle>
        <CardDescription>
          The sender and the SMTP server that every email from this app goes out through.
        </CardDescription>
        {can(Permissions.SETTINGS_EMAILING_TEST) && (
          <CardAction>
            <Button intent="secondary" size="sm" onClick={() => setOpenTestEmail(true)}>
              <Send size={14} aria-hidden />
              Send test email
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <EmailingSkeleton />
        ) : (
          <form id={formId} className="stack" onSubmit={handleSubmit(onSubmitEvent)}>
            <section className="settings-card__section" aria-labelledby={`${formId}-sender`}>
              <div className="settings-card__section-head">
                <h3 id={`${formId}-sender`} className="settings-card__section-title">
                  Sender
                </h3>
                <p className="text-sm text-muted">Who recipients see the email is from.</p>
              </div>
              <div className="form-grid form-grid--2">
                <Field required>
                  <FieldLabel>Display name</FieldLabel>
                  <FieldControl>
                    <Input
                      type="text"
                      {...register('defaultFromDisplayName')}
                      placeholder="Acme Support"
                      value={emailSettingDto?.defaultFromDisplayName ?? ''}
                      onChange={onChangeEvent}
                    />
                  </FieldControl>
                </Field>
                <Field required>
                  <FieldLabel>From address</FieldLabel>
                  <FieldControl>
                    <Input
                      type="email"
                      {...register('defaultFromAddress')}
                      placeholder="noreply@acme.com"
                      value={emailSettingDto?.defaultFromAddress ?? ''}
                      onChange={onChangeEvent}
                    />
                  </FieldControl>
                </Field>
              </div>
            </section>

            <section className="settings-card__section" aria-labelledby={`${formId}-smtp`}>
              <div className="settings-card__section-head">
                <h3 id={`${formId}-smtp`} className="settings-card__section-title">
                  SMTP server
                </h3>
                <p className="text-sm text-muted">Where the mail is handed over for delivery.</p>
              </div>
              <div className="form-grid form-grid--2">
                <Field>
                  <FieldLabel>Host</FieldLabel>
                  <FieldControl>
                    <Input
                      type="text"
                      {...register('smtpHost')}
                      placeholder="smtp.acme.com"
                      value={emailSettingDto?.smtpHost ?? ''}
                      onChange={onChangeEvent}
                    />
                  </FieldControl>
                </Field>
                <Field required>
                  <FieldLabel>Port</FieldLabel>
                  <FieldControl>
                    <Input
                      type="number"
                      inputMode="numeric"
                      {...register('smtpPort')}
                      placeholder="587"
                      value={emailSettingDto?.smtpPort ?? 0}
                      onChange={onChangeEvent}
                    />
                  </FieldControl>
                  <FieldDescription>Usually 587 with TLS, or 465 with SSL.</FieldDescription>
                </Field>
                <Field orientation="horizontal" className="settings-card__option">
                  <FieldControl>
                    <Checkbox
                      {...register('smtpEnableSsl')}
                      checked={emailSettingDto?.smtpEnableSsl}
                      onCheckedChange={(checked) => {
                        setEmailSettingDto({
                          ...emailSettingDto,
                          smtpEnableSsl: checked === true,
                        })
                      }}
                    />
                  </FieldControl>
                  <FieldLabel>Enable SSL</FieldLabel>
                  <FieldDescription>Encrypt the connection to the server.</FieldDescription>
                </Field>
                <Field orientation="horizontal" className="settings-card__option">
                  <FieldControl>
                    <Checkbox
                      name="smtpUseDefaultCredentials"
                      checked={emailSettingDto?.smtpUseDefaultCredentials}
                      onCheckedChange={(checked) =>
                        setEmailSettingDto({
                          ...emailSettingDto,
                          smtpUseDefaultCredentials: checked === true,
                        })
                      }
                    />
                  </FieldControl>
                  <FieldLabel>Use default credentials</FieldLabel>
                  <FieldDescription>Sign in as the account the server runs under.</FieldDescription>
                </Field>
              </div>
            </section>

            {!emailSettingDto?.smtpUseDefaultCredentials && (
              <section
                className="settings-card__section"
                aria-labelledby={`${formId}-credentials`}
              >
                <div className="settings-card__section-head">
                  <h3 id={`${formId}-credentials`} className="settings-card__section-title">
                    Credentials
                  </h3>
                  <p className="text-sm text-muted">
                    The account used to sign in to the SMTP server.
                  </p>
                </div>
                <div className="form-grid form-grid--2">
                  <Field className="form-grid__full">
                    <FieldLabel>Domain</FieldLabel>
                    <FieldControl>
                      <Input
                        type="text"
                        {...register('smtpDomain')}
                        placeholder="Optional"
                        value={emailSettingDto?.smtpDomain ?? ''}
                        onChange={onChangeEvent}
                      />
                    </FieldControl>
                  </Field>
                  <Field>
                    <FieldLabel>User name</FieldLabel>
                    <FieldControl>
                      <Input
                        type="text"
                        {...register('smtpUserName')}
                        autoComplete="off"
                        value={emailSettingDto?.smtpUserName ?? ''}
                        onChange={onChangeEvent}
                      />
                    </FieldControl>
                  </Field>
                  <Field>
                    <FieldLabel>Password</FieldLabel>
                    <FieldControl>
                      <PasswordInput
                        {...register('smtpPassword')}
                        autoComplete="new-password"
                        value={emailSettingDto?.smtpPassword ?? ''}
                        onChange={onChangeEvent}
                      />
                    </FieldControl>
                  </Field>
                </div>
              </section>
            )}
          </form>
        )}
      </CardContent>
      {canSave && (
        <>
          <Separator />
          <CardFooter>
            <Button type="submit" form={formId} disabled={isLoading || isSubmitting}>
              {isSubmitting && <Spinner size="sm" label="Saving email settings" />}
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  )
}
