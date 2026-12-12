'use client'
import { menuItemAdminCreate, MenuItemCreateInput } from '@/client'
import { MenuItemPreview } from '@/components/menu/MenuItemPreview'
import { PageHeader } from '@/components/shared/PageHeader'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useMenuItems } from '@/lib/hooks/useMenuItems'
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
import { ArrowLeft, ListPlus, Save } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import '../menu-editor.css'

const joinErrors = (value?: string[] | string) =>
  value ? (Array.isArray(value) ? value.join(', ') : value) : undefined

export default function CreateMenuItem() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({})

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MenuItemCreateInput>({
    defaultValues: {
      displayName: '',
      url: '',
      icon: '',
      order: 0,
      isActive: true,
      target: '_self',
      elementId: '',
      cssClass: '',
      pageId: '',
      requiredPermissionName: '',
    },
  })

  // Fetch all menu items for parent selection
  const { data: menuItems } = useMenuItems(0, 1000)

  const onSubmit = async (data: MenuItemCreateInput) => {
    setIsSubmitting(true)
    try {
      await menuItemAdminCreate({
        body: data,
      })
      toast('Menu item created', {
        description: 'Menu Item Created Successfully',
        intent: 'success',
      })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetMenuItems] })
      router.push('/admin/cms/menus')
    } catch (err: unknown) {
      console.error('Menu item creation error:', err)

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
            description: 'Menu item creation failed. Please check your input and try again.',
            intent: 'danger',
          })
        }
      } else if (err instanceof Error) {
        toast('Error', { description: (err as Error).message, intent: 'danger' })
      } else {
        toast('Failed', {
          description: 'Menu item creation failed. Please try again.',
          intent: 'danger',
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="menu-editor">
      <PageHeader
        icon={<ListPlus />}
        eyebrow="Content"
        title="Create Menu Item"
        description="Add a new menu item to your website."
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
            <AlertTitle>The menu item wasn&apos;t created</AlertTitle>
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
                  <FieldLabel>Parent Menu Item</FieldLabel>
                  <Select
                    onValueChange={(value) =>
                      setValue('parentId', value === 'none' ? null : value)
                    }
                    defaultValue="none"
                  >
                    <FieldControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select parent menu item" />
                      </SelectTrigger>
                    </FieldControl>
                    <SelectContent>
                      <SelectItem value="none">No Parent (Top Level)</SelectItem>
                      {menuItems?.items
                        ?.filter((item) => item.id)
                        .map((item) => (
                          <SelectItem key={item.id} value={item.id!}>
                            {item.displayName}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Select a parent menu item to create a submenu</FieldDescription>
                  <FieldError>{joinErrors(formErrors.parentId)}</FieldError>
                </Field>

                <Field>
                  <FieldLabel>Icon</FieldLabel>
                  <FieldControl>
                    <Input {...register('icon')} placeholder="home, user, settings" />
                  </FieldControl>
                  <FieldDescription>Icon name (optional)</FieldDescription>
                  <FieldError>{joinErrors(formErrors.icon)}</FieldError>
                </Field>

                <Field>
                  <FieldLabel>Order</FieldLabel>
                  <FieldControl>
                    <Input
                      type="number"
                      inputMode="numeric"
                      {...register('order', { valueAsNumber: true })}
                      placeholder="0"
                    />
                  </FieldControl>
                  <FieldDescription>Display order (lower numbers appear first)</FieldDescription>
                  <FieldError>{joinErrors(formErrors.order)}</FieldError>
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
                  <Select onValueChange={(value) => setValue('target', value)} defaultValue="_self">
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
            {isSubmitting ? 'Creating...' : 'Create Menu Item'}
          </Button>
        </div>
      </form>
    </div>
  )
}
