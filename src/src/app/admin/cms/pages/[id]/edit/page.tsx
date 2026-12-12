'use client'
import { pageAdminUpdate, UpdatePageInputDto, VoloCmsKitAdminPagesPageDto } from '@/client'
import { PuckEditor } from '@/components/puck/PuckEditor'
import { htmlToPuckData, isPuckData } from '@/components/puck/utils'
import ErrorState from '@/components/shared/ErrorState'
import { PageHeader } from '@/components/shared/PageHeader'
import { QueryNames } from '@/lib/hooks/QueryConstants'
import { useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { usePage } from '@/lib/hooks/usePages'
import { Permissions } from '@/lib/utils'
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
  Kbd,
  Spinner,
  toast,
} from '@nuvui/react'
import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  CircleCheck,
  Clock,
  ExternalLink,
  FilePen,
  FileQuestion,
  FileText,
  Lock,
  RefreshCw,
  Save,
} from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import '@/components/page/page-builder.css'

const joinErrors = (value?: string[] | string) =>
  value ? (Array.isArray(value) ? value.join(', ') : value) : undefined

// Auto-slug generation utility
const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .replace(/^-|-$/g, '')
}

export default function EditPage() {
  const { can } = useGrantedPolicies()
  const queryClient = useQueryClient()
  const params = useParams()
  const pageId = params.id as string

  // Force re-render when pageId changes
  const key = `edit-page-${pageId}`
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({})
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isFormLoaded, setIsFormLoaded] = useState(false)

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<any>({
    defaultValues: {
      title: '',
      slug: '',
      layoutName: '',
      content: '',
      script: '',
      style: '',
      concurrencyStamp: '',
    },
  })

  const { data: page, isLoading, isError, error, refetch } = usePage(pageId)
  const watchedTitle = watch('title')
  const watchedSlug = watch('slug')

  // Reset form loaded state when pageId changes
  useEffect(() => {
    setIsFormLoaded(false)
  }, [pageId])

  // Auto-generate slug from title (only if slug is empty or matches old title)
  useEffect(() => {
    if (
      watchedTitle &&
      page &&
      (!watchedSlug ||
        watchedSlug === generateSlug((page as VoloCmsKitAdminPagesPageDto).title || ''))
    ) {
      const generatedSlug = generateSlug(watchedTitle)
      setValue('slug', generatedSlug)
    }
  }, [watchedTitle, watchedSlug, page, setValue])

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(isDirty)
  }, [isDirty])

  // Load page data into form
  useEffect(() => {
    if (page) {
      const pageData = page as VoloCmsKitAdminPagesPageDto

      // Convert content to Puck data if it's HTML
      let puckContent: any = pageData.content

      if (typeof pageData.content === 'string') {
        try {
          // Try to parse as JSON first
          const parsed = JSON.parse(pageData.content)
          if (isPuckData(parsed)) {
            puckContent = parsed
          } else {
            // Convert HTML to Puck data
            puckContent = htmlToPuckData(pageData.content)
          }
        } catch (error) {
          // If not JSON, convert HTML to Puck data
          puckContent = htmlToPuckData(pageData.content)
        }
      } else if (pageData.content && typeof pageData.content === 'object') {
        // If it's already an object, ensure it's properly formatted
        puckContent = isPuckData(pageData.content)
          ? pageData.content
          : {
              content: [],
              root: { props: { title: pageData.title || 'New Page' } },
              zones: {},
            }
      } else {
        // Default empty Puck data with welcome block
        puckContent = {
          content: [],
          root: { props: { title: pageData.title || 'New Page' } },
          zones: {},
        }
      }

      // Ensure content is a string for the form
      const contentString =
        typeof puckContent === 'string' ? puckContent : JSON.stringify(puckContent)

      reset({
        title: pageData.title || '',
        slug: pageData.slug || '',
        layoutName: pageData.layoutName || '',
        content: contentString,
        script: pageData.script || '',
        style: pageData.style || '',
        concurrencyStamp: pageData.concurrencyStamp || '',
      })
      setIsFormLoaded(true)
    }
  }, [page, reset])

  // Save draft to localStorage
  const saveDraft = useCallback(() => {
    const formData = watch()
    localStorage.setItem(`page-draft-${pageId}`, JSON.stringify(formData))
    toast('Draft Saved', { description: 'Your changes have been saved as a draft.', intent: 'success' })
  }, [watch, pageId])

  // Load draft from localStorage
  useEffect(() => {
    const savedDraft = localStorage.getItem(`page-draft-${pageId}`)
    if (savedDraft && !page) {
      try {
        const draftData = JSON.parse(savedDraft)
        Object.entries(draftData).forEach(([key, value]) => {
          if (key in draftData && value !== undefined) {
            setValue(key as keyof UpdatePageInputDto, value as any)
          }
        })
        toast('Draft Loaded', { description: 'Your previous draft has been loaded.', intent: 'info' })
      } catch (error) {
        console.error('Error loading draft:', error)
      }
    }
  }, [setValue, pageId, page])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        if (hasUnsavedChanges) {
          saveDraft()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [hasUnsavedChanges, saveDraft])

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ''
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  const onSubmit = async (data: any) => {
    if (!can(Permissions.CMSKIT_PAGES_UPDATE)) {
      toast('Access Denied', { description: 'You do not have permission to update pages.', intent: 'danger' })
      return
    }

    setIsSubmitting(true)
    try {
      const apiData = { ...data }
      await pageAdminUpdate({
        path: { id: pageId },
        body: apiData,
      })
      toast('Success', { description: 'Page Updated Successfully', intent: 'success' })
      // Invalidate both the specific page and the pages list
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetPage, pageId] })
      queryClient.invalidateQueries({ queryKey: [QueryNames.GetPages] })
      localStorage.removeItem(`page-draft-${pageId}`) // Clear draft after successful save
      
      // Remove the redirect - stay on the current page
      // router.push('/admin/cms')
    } catch (err: unknown) {
      console.error('Page update error:', err)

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
          toast('Failed', { description: 'Page update failed. Please check your input and try again.', intent: 'danger' })
        }
      } else if (err instanceof Error) {
        toast('Error', { description: (err as Error).message, intent: 'danger' })
      } else {
        toast('Failed', { description: 'Page update failed. Please try again.', intent: 'danger' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="page-builder__state" role="status">
        <Spinner size="lg" label="" />
        <p className="text-muted">Loading page data...</p>
        <p className="text-xs text-muted text-mono">Page ID: {pageId}</p>
      </div>
    )
  }
  if (isError) {
    console.error('Page loading error:', error)
    return <ErrorState />
  }

  if (!page && !isLoading) {
    return (
      <Empty className="page-builder__empty">
        <EmptyMedia>
          <FileQuestion size={22} aria-hidden />
        </EmptyMedia>
        <EmptyTitle asChild>
          <h1>Page Not Found</h1>
        </EmptyTitle>
        <EmptyDescription>
          The page you are looking for doesn&apos;t exist or failed to load.
        </EmptyDescription>
        <EmptyActions>
          <Button asChild>
            <Link href="/admin/cms">
              <ArrowLeft size={16} aria-hidden />
              Back to CMS
            </Link>
          </Button>
          <Button intent="secondary" onClick={() => refetch()}>
            <RefreshCw size={16} aria-hidden />
            Retry
          </Button>
        </EmptyActions>
      </Empty>
    )
  }

  if (!can(Permissions.CMSKIT_PAGES_UPDATE)) {
    return (
      <Empty className="page-builder__empty">
        <EmptyMedia>
          <Lock size={22} aria-hidden />
        </EmptyMedia>
        <EmptyTitle asChild>
          <h1>Access Denied</h1>
        </EmptyTitle>
        <EmptyDescription>You do not have permission to update pages.</EmptyDescription>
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

  const savedSlug = (page as VoloCmsKitAdminPagesPageDto).slug

  return (
    <div key={key} className="page-builder">
      <PageHeader
        icon={<FilePen />}
        eyebrow="Content"
        title="Edit Page"
        description="Visual page builder. Change the settings or the blocks, then save."
        actions={
          <Button asChild intent="ghost">
            <Link href="/admin/cms">
              <ArrowLeft size={16} aria-hidden />
              Back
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
          {hasUnsavedChanges ? (
            <Badge intent="warning" className="page-builder__status">
              <Clock size={12} aria-hidden />
              Unsaved Changes
            </Badge>
          ) : (
            <Badge intent="success" variant="outline" className="page-builder__status">
              <CircleCheck size={12} aria-hidden />
              Saved
            </Badge>
          )}
        </div>

        <div className="page-builder__actions">
          <span className="page-builder__hint">
            <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd> saves a draft
          </span>
          <Button
            size="sm"
            intent="ghost"
            onClick={() => {
              refetch()
            }}
            disabled={isLoading}
          >
            <RefreshCw size={16} aria-hidden />
            {isLoading ? 'Loading...' : 'Refresh'}
          </Button>

          {savedSlug && (
            <Button asChild size="sm" intent="secondary">
              <a href={`/pages/${savedSlug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={16} aria-hidden />
                View Page
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          )}

          <Button size="sm" disabled={isSubmitting} onClick={handleSubmit(onSubmit)}>
            {isSubmitting ? <Spinner size="sm" label="" /> : <Save size={16} aria-hidden />}
            {isSubmitting ? 'Saving...' : 'Save Changes'}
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
                      maxLength: { value: 100, message: 'Slug must be less than 100 characters' },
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
              <AlertTitle>The page wasn&apos;t saved</AlertTitle>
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
            if (!isFormLoaded) {
              return (
                <div className="page-builder__canvas-state" role="status">
                  <Spinner size="lg" label="" />
                  <p>Loading page content...</p>
                </div>
              )
            }

            // Ensure we pass proper Puck data structure to the editor
            let puckData = field.value
            if (typeof field.value === 'string') {
              try {
                puckData = JSON.parse(field.value)
              } catch (error) {
                console.warn('Failed to parse content as JSON, using default')
                puckData = {
                  content: [],
                  root: { props: { title: 'New Page' } },
                  zones: {},
                }
              }
            }

            const contentKey = field.value ? JSON.stringify(field.value).slice(0, 50) : 'empty'
            return (
              <PuckEditor
                key={`puck-editor-${contentKey}`} // Force re-render when content changes
                data={puckData}
                onChange={(newData) => {
                  // Store as JSON string in the form
                  const dataToStore =
                    typeof newData === 'string' ? newData : JSON.stringify(newData)
                  field.onChange(dataToStore)
                }}
              />
            )
          }}
        />
      </section>
    </div>
  )
}
