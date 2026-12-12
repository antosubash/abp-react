'use client'
import { FeatureGroupDto, UpdateFeaturesDto, featuresDelete, featuresUpdate } from '@/client'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useFeatures } from '@/lib/hooks/useFeatures'
import { PermissionProvider, Permissions } from '@/lib/utils'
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
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
  Skeleton,
  Switch,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { RotateCcw, ToggleRight } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import './tenant.css'

export type FeatureListProps = {
  onDismiss: () => void
  tenantId: string
}

export const FeatureList = ({ onDismiss, tenantId }: FeatureListProps) => {
  const { data, isLoading } = useFeatures(PermissionProvider.T, tenantId)
  const queryClient = useQueryClient()
  const [enableSetting, setEnableSetting] = useState<boolean>(false)
  const [enableEmailSetting, setEnableEmailSetting] = useState<boolean>(false)
  const [open, setOpen] = useState(false)
  const [resetting, setResetting] = useState(false)
  const formId = useId()
  const {
    handleSubmit,
    formState: { isSubmitting },
  } = useForm()

  const onCloseEvent = () => {
    setOpen(false)
    onDismiss()
  }

  useEffect(() => {
    setOpen(true)
    data?.groups?.forEach((g) => {
      g.features?.forEach((f) => {
        if (f.name === Permissions.SETTINGS_EMAILING && f.value === 'true') {
          setEnableSetting(true)
        } else if (f.name === Permissions.SETTINGS_EMAILING_TEST && f.value === 'true') {
          setEnableEmailSetting(true)
        }
      })
    })
    return () => {
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetFeatures] }).then()
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetTenants] }).then()
      queryClient.invalidateQueries({ queryKey: [PermissionProvider.T] }).then()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDismiss, data])

  const onCheckedEvent = (value: boolean, name: string) => {
    if (name === Permissions.SETTINGS_EMAILING) {
      setEnableSetting(value)
    } else if (name === Permissions.SETTINGS_EMAILING_TEST) {
      setEnableEmailSetting(value)
    }
  }

  const onSubmit = async () => {
    try {
      const featureUpdateDto = {} as UpdateFeaturesDto
      featureUpdateDto.features = [
        {
          name: Permissions.SETTINGS_EMAILING,
          value: enableSetting.toString(),
        },
        {
          name: Permissions.SETTINGS_EMAILING_TEST,
          value: enableEmailSetting.toString(),
        },
      ]

      await featuresUpdate({
        body: featureUpdateDto,
        query: { providerKey: PermissionProvider.T, providerName: tenantId },
      })
      toast('Features saved', {
        description: "The tenant's features have been updated.",
        intent: 'success',
      })
      onCloseEvent()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Features not saved', {
          description: 'Feature update failed. Please try again.',
          intent: 'danger',
        })
      }
    }
  }

  const onResetToDefaultEvent = async () => {
    setResetting(true)
    try {
      await featuresDelete({
        query: { providerKey: PermissionProvider.T, providerName: tenantId },
      })
      toast('Features reset', {
        description: 'Features have been set back to their defaults.',
        intent: 'success',
      })
      onCloseEvent()
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast('Features not reset', {
          description: "Features couldn't be reset to their defaults.",
          intent: 'danger',
        })
      }
    } finally {
      setResetting(false)
    }
  }

  const groups = data?.groups ?? []
  const busy = isSubmitting || resetting

  return (
    <Dialog open={open} onOpenChange={onCloseEvent}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Tenant features</DialogTitle>
          <DialogDescription>
            Turn features on or off for this tenant. Changes apply once you save.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id={formId} className="feature-list" onSubmit={handleSubmit(onSubmit)}>
            {isLoading ? (
              <div className="feature-list__group" aria-busy="true" aria-label="Loading features">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="feature-list__row feature-list__skeleton">
                    <Skeleton className="feature-list__skeleton-switch" />
                    <div className="stack stack--xs feature-list__grow">
                      <Skeleton shape="text" className="feature-list__skeleton-title" />
                      <Skeleton shape="text" />
                    </div>
                  </div>
                ))}
              </div>
            ) : groups.length === 0 ? (
              <Empty>
                <EmptyMedia>
                  <ToggleRight size={22} aria-hidden />
                </EmptyMedia>
                <EmptyTitle>No features to manage</EmptyTitle>
                <EmptyDescription>
                  This tenant has no features that can be turned on or off.
                </EmptyDescription>
              </Empty>
            ) : (
              groups.map((el: FeatureGroupDto) => (
                <section
                  key={el.name ?? el.displayName}
                  className="feature-list__group"
                  aria-label={el.displayName ?? undefined}
                >
                  <h3 className="feature-list__group-title">{el.displayName}</h3>
                  {el.features?.map((feature) => (
                    <Field
                      key={feature.name}
                      orientation="horizontal"
                      className="feature-list__row"
                    >
                      <FieldControl>
                        <Switch
                          name={feature.name!}
                          checked={
                            feature.name === Permissions.SETTINGS_EMAILING
                              ? enableSetting
                              : enableEmailSetting
                          }
                          onCheckedChange={(checked) => onCheckedEvent(checked, feature.name!)}
                        />
                      </FieldControl>
                      <FieldLabel>{feature.displayName}</FieldLabel>
                      {feature.description && (
                        <FieldDescription>{feature.description}</FieldDescription>
                      )}
                    </Field>
                  ))}
                </section>
              ))
            )}
          </form>
        </DialogBody>
        <DialogFooter>
          <Button
            intent="ghost"
            className="feature-list__reset"
            disabled={busy}
            onClick={onResetToDefaultEvent}
          >
            <RotateCcw size={16} aria-hidden />
            Reset to default
          </Button>
          <DialogClose asChild>
            <Button intent="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={busy}>
            {isSubmitting ? 'Saving…' : 'Save features'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
