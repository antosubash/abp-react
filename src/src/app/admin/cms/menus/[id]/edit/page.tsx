'use client'
import { menuItemAdminUpdate, MenuItemUpdateInput, MenuItemWithDetailsDto } from '@/client'
import { MenuItemPreview } from '@/components/menu/MenuItemPreview'
import ErrorState from '@/components/shared/ErrorState'
import Loader from '@/components/shared/Loader'
import { PageHeader } from '@/components/shared/PageHeader'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useMenuItem } from '@/lib/hooks/useMenuItems'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  Switch,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, FileQuestion, PencilLine, Save } from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import '../../menu-editor.css'

const joinErrors = (value?: string[] | string) =>
  value ? (Array.isArray(value) ? value.join(', ') : value) : undefined

export default function EditMenuItem() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const params = useParams()
  const menuItemId = params.id as string
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({})

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<MenuItemUpdateInput>({
    defaultValues: {
      displayName: '',
      url: '',
      icon: '',
      isActive: true,
      target: '_self',
      elementId: '',
      cssClass: '',
      pageId: '',
      requiredPermissionName: '',
      concurrencyStamp: '',
    },
  })

  const { data: menuItem, isLoading, isError } = useMenuItem(menuItemId)

  // Load menu item data into form
  useEffect(() => {
    if (menuItem && !isLoading) {
      const menuItemData = menuItem as MenuItemWithDetailsDto
      reset({
        displayName: menuItemData.displayName || '',
        url: menuItemData.url || '',
        icon: menuItemData.icon || '',
        isActive: menuItemData.isActive || true,
        target: menuItemData.target || '_self',
        elementId: menuItemData.elementId || '',
        cssClass: menuItemData.cssClass || '',
        pageId: menuItemData.pageId || '',
        requiredPermissionName: menuItemData.requiredPermissionName || '',
        concurrencyStamp: menuItemData.concurrencyStamp || '',
      })
    }
  }, [menuItem, isLoading, reset])

  const onSubmit = async (data: MenuItemUpdateInput) => {
    setIsSubmitting(true)
    try {
      await menuItemAdminUpdate({
        path: { id: menuItemId },
        body: data,
      })
      toast('Menu item updated', {
        description: 'Menu Item Updated Successfully',
        intent: 'success',
      })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetMenuItems] })
      router.push('/admin/cms/menus')
    } catch (err: unknown) {
      console.error('Menu item update error:', err)

      if (err && typeof err === 'object' && 'error' in err) {
        const errorData = err as any
        if (errorData.error?.details) {
          setFormErrors(errorData.error.details)
          const errorMessages = Object.entries(errorData.error.details)
            .map(
              ([field, messages]) =>
                `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
            )
            .join('\n')

          toast('Validation Error', { description: errorMessages, intent: 'danger' })
        } else if (errorData.error?.message) {
          toast('Error', { description: errorData.error.message, intent: 'danger' })
        } else {
          toast('Failed', {
            description: 'Menu item update failed. Please check your input and try again.',
            intent: 'danger',
          })
        }
      } else if (err instanceof Error) {
        toast('Error', { description: (err as Error).message, intent: 'danger' })
      } else {
        toast('Failed', {
          description: 'Menu item update failed. Please try again.',
          intent: 'danger',
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <Loader label="Loading menu item" />
  if (isError) return <ErrorState />

  if (!menuItem) {
    return (
      <Empty className="menu-editor__empty">
        <EmptyMedia>
          <FileQuestion size={22} aria-hidden />
        </EmptyMedia>
        <EmptyTitle asChild>
          <h1>Menu Item Not Found</h1>
        </EmptyTitle>
        <EmptyDescription>The menu item you are looking for doesn&apos;t exist.</EmptyDescription>
        <EmptyActions>
          <Button asChild>
            <Link href="/admin/cms/menus">
              <ArrowLeft size={16} aria-hidden />
              Back to Menu Items
            </Link>
          </Button>
        </EmptyActions>
      </Empty>
    )
  }

  return (
    <div className="menu-editor">
      <PageHeader
        icon={<PencilLine />}
        eyebrow="Content"
        title="Edit Menu Item"
        description="Update menu item details and settings."
        actions={
          <Button asChild intent="ghost">
            <Link href="/admin/cms/menus">
              <ArrowLeft size={16} aria-hidden />
              Back to Menu Items
            </Link>
          </Button>
        }
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="stack stack--lg">
        {/* General error display */}
        {Object.keys(formErrors).length > 0 && (
          <Alert intent="danger">
            <AlertTitle>The menu item wasn&apos;t saved</AlertTitle>
            <AlertDescription>
              <ul className="menu-editor__errors">
                {Object.entries(formErrors).map(([field, messages]) => (
                  <li key={field}>
                    <strong>{field}:</strong>{' '}
                    {Array.isArray(messages) ? messages.join(', ') : messages}
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <div className="menu-editor__layout">
          <Card>
            <CardHeader>
              <CardTitle asChild>
                <h2>Menu Item Information</h2>
              </CardTitle>
              <CardDescription>Basic menu item details and settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="form-grid form-grid--2">
                <Field required>
                  <FieldLabel>Display Name</FieldLabel>
                  <FieldControl>
                    <Input
                      {...register('displayName', {
                        required: 'Display name is required',
                        minLength: {
                          value: 1,
                          message: 'Display name must be at least 1 character',
                        },
                        maxLength: {
                          value: 200,
                          message: 'Display name must be less than 200 characters',
                        },
                      })}
                      placeholder="Enter menu item name"
                    />
                  </FieldControl>
                  <FieldError>
                    {[errors.displayName?.message, joinErrors(formErrors.displayName)]
                      .filter(Boolean)
                      .join(' ')}
                  </FieldError>
                </Field>

                <Field className="menu-editor__code">
                  <FieldLabel>URL</FieldLabel>
                  <FieldControl>
                    <Input {...register('url')} placeholder="https://example.com" />
                  </FieldControl>
                  <FieldDescription>Leave empty if linking to a page</FieldDescription>
                  <FieldError>{joinErrors(formErrors.url)}</FieldError>
                </Field>

                <Field className="form-grid__full">
                  <FieldLabel>Icon</FieldLabel>
                  <FieldControl>
                    <Input {...register('icon')} placeholder="home, user, settings" />
                  </FieldControl>
                  <FieldDescription>Icon name (optional)</FieldDescription>
                  <FieldError>{joinErrors(formErrors.icon)}</FieldError>
                </Field>

              </div>
            </CardContent>
          </Card>

          <div className="menu-editor__aside">
            <MenuItemPreview
              displayName={watch('displayName')}
              url={watch('url')}
              target={watch('target')}
              isActive={watch('isActive')}
            />

            <Card>
              <CardHeader>
                <CardTitle asChild>
                  <h2>Behavior &amp; access</h2>
                </CardTitle>
                <CardDescription>Where it opens, who sees it and how it&apos;s marked up.</CardDescription>
              </CardHeader>
              <CardContent className="form-grid">
                <Field orientation="horizontal">
                  <FieldControl>
                    <Switch
                      checked={watch('isActive')}
                      onCheckedChange={(checked) => setValue('isActive', checked)}
                    />
                  </FieldControl>
                  <FieldLabel>Active</FieldLabel>
                  <FieldDescription>Whether this menu item is visible</FieldDescription>
                </Field>

                <Field>
                  <FieldLabel>Target</FieldLabel>
                  <Select
                    onValueChange={(value) => setValue('target', value)}
                    value={watch('target') || '_self'}
                  >
                    <FieldControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select target" />
                      </SelectTrigger>
                    </FieldControl>
                    <SelectContent>
                      <SelectItem value="_self">Same Window</SelectItem>
                      <SelectItem value="_blank">New Window</SelectItem>
                      <SelectItem value="_parent">Parent Frame</SelectItem>
                      <SelectItem value="_top">Top Frame</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError>{joinErrors(formErrors.target)}</FieldError>
                </Field>

                <Field className="menu-editor__code">
                  <FieldLabel>Required Permission</FieldLabel>
                  <FieldControl>
                    <Input
                      {...register('requiredPermissionName')}
                      placeholder="Permissions.CMSKIT_PAGES_CREATE"
                    />
                  </FieldControl>
                  <FieldDescription>Permission required to see this menu item</FieldDescription>
                  <FieldError>{joinErrors(formErrors.requiredPermissionName)}</FieldError>
                </Field>

                <Field className="menu-editor__code">
                  <FieldLabel>CSS Class</FieldLabel>
                  <FieldControl>
                    <Input {...register('cssClass')} placeholder="custom-menu-item" />
                  </FieldControl>
                  <FieldDescription>Additional CSS classes</FieldDescription>
                  <FieldError>{joinErrors(formErrors.cssClass)}</FieldError>
                </Field>

                <Field className="menu-editor__code">
                  <FieldLabel>Element ID</FieldLabel>
                  <FieldControl>
                    <Input {...register('elementId')} placeholder="menu-item-1" />
                  </FieldControl>
                  <FieldDescription>HTML element ID (optional)</FieldDescription>
                  <FieldError>{joinErrors(formErrors.elementId)}</FieldError>
                </Field>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="menu-editor__footer">
          <Button asChild intent="secondary">
            <Link href="/admin/cms/menus">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Spinner size="sm" label="" /> : <Save size={16} aria-hidden />}
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}
