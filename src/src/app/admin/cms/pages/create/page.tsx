'use client'

import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, FilePlus2, FileText, Lock, Save } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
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
  InputGroup,
  InputGroupAddon,
  Spinner,
  toast,
} from '@nuvui/react'

import { pageAdminCreate } from '@/client'
import { PuckEditor } from '@/components/puck/PuckEditor'
import { PageHeader } from '@/components/shared/PageHeader'
import { useAppConfig } from '@/lib/hooks/useAppConfig'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { Permissions } from '@/lib/utils'
import '@/components/page/page-builder.css'

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

// Default content structure for new pages
const getDefaultContent = () => ({
  content: [],
  root: {
    props: {
      title: 'New Page',
    },
  },
  zones: {},
})

const joinErrors = (value?: string[] | string) =>
  value ? (Array.isArray(value) ? value.join(', ') : value) : undefined

export default function CreatePage() {
  const { can } = useGrantedPolicies()
  const { isLoading: isAppConfigLoading } = useAppConfig()
  const queryClient = useQueryClient()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({})

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<any>({
    defaultValues: {
      title: '',
      slug: '',
      layoutName: '',
      content: getDefaultContent(),
      script: '',
      style: '',
    },
  })

  const watchedTitle = watch('title')
  const watchedSlug = watch('slug')

  // Auto-generate slug from title
  if (watchedTitle && !watchedSlug) {
    const generatedSlug = generateSlug(watchedTitle)
    setValue('slug', generatedSlug)
  }

  const onSubmit = async (data: any) => {
    if (isSubmitting) return

    setIsSubmitting(true)
    setFormErrors({})

    try {
      // Ensure content is properly formatted
      let contentToSubmit = data.content

      if (typeof contentToSubmit === 'object') {
        // Update the root title with the page title
        contentToSubmit = {
          ...contentToSubmit,
          root: {
            ...contentToSubmit.root,
            props: {
              ...contentToSubmit.root?.props,
              title: data.title,
            },
          },
        }

        contentToSubmit = JSON.stringify(contentToSubmit)
      } else if (typeof contentToSubmit === 'string') {
      } else {
        console.warn(
          'Content is neither object nor string:',
          typeof contentToSubmit,
          contentToSubmit
        )
        // Fallback to default content
        contentToSubmit = JSON.stringify(getDefaultContent())
      }

      const apiData = {
        title: data.title,
        slug: data.slug,
        layoutName: data.layoutName || '',
        content: contentToSubmit,
        script: data.script || '',
        style: data.style || '',
      }

      await pageAdminCreate({
        body: apiData,
      })

      toast('Page created', { description: 'Page created successfully.', intent: 'success' })

      // Invalidate and refetch pages list
      queryClient.invalidateQueries({ queryKey: ['pages'] })

      // Remove the redirect - stay on the current page
      // router.push('/admin/cms/pages')
    } catch (error: any) {
      console.error('Error creating page:', error)

      if (error.response?.data?.error?.details) {
        setFormErrors(error.response.data.error.details)
      } else if (error.response?.data?.error?.message) {
        toast('Error', { description: error.response.data.error.message, intent: 'danger' })
      } else {
        toast('Error', {
          description: error.message || 'Failed to create page.',
          intent: 'danger',
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // Show loading state while app config is loading
  if (isAppConfigLoading) {
    return (
      <div className="page-builder__state" role="status">
        <Spinner size="lg" label="" />
        <h2>Loading...</h2>
        <p className="text-muted">Checking permissions...</p>
      </div>
    )
  }

  if (!can(Permissions.CMSKIT_PAGES_CREATE)) {
    return (
      <Empty className="page-builder__empty">
        <EmptyMedia>
          <Lock size={22} aria-hidden />
        </EmptyMedia>
        <EmptyTitle asChild>
          <h1>Access Denied</h1>
        </EmptyTitle>
        <EmptyDescription>You do not have permission to create pages.</EmptyDescription>
        <EmptyActions>
          <Button asChild>
            <Link href="/admin/cms">
              <ArrowLeft size={16} aria-hidden />
              Back to CMS
            </Link>
          </Button>
        </EmptyActions>
      </Empty>
    )
  }

  return (
    <div className="page-builder">
      <PageHeader
        icon={<FilePlus2 />}
        eyebrow="Content"
        title="Create New Page"
        description="Visual page builder. Set the basics, then drag blocks onto the canvas."
        actions={
          <Button asChild intent="ghost">
            <Link href="/admin/cms/pages">
              <ArrowLeft size={16} aria-hidden />
              Back to Pages
            </Link>
          </Button>
        }
      />

      {/* Sticky toolbar */}
      <div className="page-builder__toolbar glass">
        <div className="page-builder__identity">
          <span className="page-builder__doc-icon" aria-hidden="true">
            <FileText size={18} />
          </span>
          <div className="page-builder__doc">
            <p className="page-builder__doc-title truncate">{watchedTitle || 'Untitled page'}</p>
            <p className="page-builder__doc-path truncate">/pages/{watchedSlug || 'page-slug'}</p>
          </div>
          <Badge intent="neutral" className="page-builder__status">
            Draft, not saved yet
          </Badge>
        </div>

        <div className="page-builder__actions">
          <Button disabled={isSubmitting} onClick={handleSubmit(onSubmit)}>
            {isSubmitting ? <Spinner size="sm" label="" /> : <Save size={16} aria-hidden />}
            {isSubmitting ? 'Creating...' : 'Create Page'}
          </Button>
        </div>
      </div>

      {/* Form Fields */}
      <Card>
        <CardHeader>
          <CardTitle asChild>
            <h2>Page settings</h2>
          </CardTitle>
          <CardDescription>The title, the address and the layout the page uses.</CardDescription>
        </CardHeader>
        <CardContent className="stack">
          <div className="form-grid form-grid--2">
            <Field required>
              <FieldLabel>Title</FieldLabel>
              <FieldControl>
                <Input
                  {...register('title', {
                    required: 'Title is required',
                    minLength: { value: 1, message: 'Title must be at least 1 character' },
                    maxLength: {
                      value: 200,
                      message: 'Title must be less than 200 characters',
                    },
                  })}
                  placeholder="Enter page title"
                />
              </FieldControl>
              <FieldError>
                {[errors.title?.message?.toString(), joinErrors(formErrors.title)]
                  .filter(Boolean)
                  .join(' ')}
              </FieldError>
            </Field>

            <Field required className="page-builder__code">
              <FieldLabel>Slug</FieldLabel>
              <InputGroup>
                <InputGroupAddon>/pages/</InputGroupAddon>
                <FieldControl>
                  <Input
                    {...register('slug', {
                      required: 'Slug is required',
                      pattern: {
                        value: /^[a-z0-9-]+$/,
                        message: 'Slug can only contain lowercase letters, numbers, and hyphens',
                      },
                      minLength: { value: 1, message: 'Slug must be at least 1 character' },
                      maxLength: {
                        value: 100,
                        message: 'Slug must be less than 100 characters',
                      },
                    })}
                    placeholder="page-slug"
                  />
                </FieldControl>
              </InputGroup>
              <FieldDescription>Auto-generated from title. You can customize it.</FieldDescription>
              <FieldError>
                {[errors.slug?.message?.toString(), joinErrors(formErrors.slug)]
                  .filter(Boolean)
                  .join(' ')}
              </FieldError>
            </Field>

            <Field className="form-grid__full">
              <FieldLabel>Layout Name</FieldLabel>
              <FieldControl>
                <Input {...register('layoutName')} placeholder="Layout name (optional)" />
              </FieldControl>
              <FieldDescription>Specify a custom layout template for this page</FieldDescription>
              <FieldError>{joinErrors(formErrors.layoutName)}</FieldError>
            </Field>
          </div>

          {/* General error display */}
          {Object.keys(formErrors).length > 0 && (
            <Alert intent="danger">
              <AlertTitle>The page wasn&apos;t created</AlertTitle>
              <AlertDescription>Please fix the errors above before submitting.</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Main Content - Puck Editor */}
      <section className="page-builder__canvas" aria-label="Page editor">
        <Controller
          name="content"
          control={control}
          render={({ field }) => {
            // Ensure we pass proper Puck data structure to the editor
            let puckData = field.value
            if (typeof field.value === 'string') {
              try {
                puckData = JSON.parse(field.value)
              } catch (error) {
                console.warn('Failed to parse content as JSON, using default')
                puckData = getDefaultContent()
              }
            }

            return (
              <PuckEditor
                data={puckData}
                onChange={(newData) => {
                  // Store as JSON string in the form
                  const dataToStore =
                    typeof newData === 'string' ? newData : JSON.stringify(newData)
                  field.onChange(dataToStore)
                }}
                onSave={(data) => {
                  const dataToStore = typeof data === 'string' ? data : JSON.stringify(data)
                  field.onChange(dataToStore)
                  handleSubmit(onSubmit)()
                }}
              />
            )
          }}
        />
      </section>
    </div>
  )
}
