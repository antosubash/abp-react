'use client'
import { VoloCmsKitContentsPageDto } from '@/client'
import { PageView } from '@/components/page/PageView'
import ErrorState from '@/components/shared/ErrorState'
import Loader from '@/components/shared/Loader'
import { usePageBySlug } from '@/lib/hooks/usePages'
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@nuvui/react'
import { ArrowLeft, FileQuestion, Home, RefreshCw, SearchX, TriangleAlert, WifiOff } from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import React, { type ReactNode, useEffect, useState } from 'react'
import './page-status.css'

type PageStatusProps = {
  tone: 'warning' | 'info' | 'danger' | 'neutral'
  icon: ReactNode
  title: string
  description: ReactNode
  children?: ReactNode
  actions: ReactNode
}

/** A centered card that says why the page can't be shown, and what to do next. */
function PageStatus({ tone, icon, title, description, children, actions }: PageStatusProps) {
  return (
    <div className="page-status">
      <Card className="page-status__card">
        <CardHeader className="page-status__header">
          <span className={`page-status__icon page-status__icon--${tone}`} aria-hidden="true">
            {icon}
          </span>
          <CardTitle asChild>
            <h1 className="page-status__title">{title}</h1>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        {children && <CardContent>{children}</CardContent>}
        <CardFooter>{actions}</CardFooter>
      </Card>
    </div>
  )
}

function HomeButton({ intent = 'secondary' }: { intent?: 'primary' | 'secondary' }) {
  return (
    <Button asChild intent={intent}>
      <Link href="/">
        <Home size={16} aria-hidden />
        Go home
      </Link>
    </Button>
  )
}

export default function PageViewPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const [retryCount, setRetryCount] = useState(0)

  const { data: page, isLoading, isError, error, refetch } = usePageBySlug(slug)

  // Handle retry logic
  const handleRetry = () => {
    setRetryCount((prev) => prev + 1)
    refetch()
  }

  // Reset retry count when slug changes
  useEffect(() => {
    setRetryCount(0)
  }, [slug])

  if (isLoading) {
    return (
      <div className="page-status">
        <Loader label="Loading page" />
      </div>
    )
  }

  // Handle different types of errors gracefully
  if (isError) {
    const errorMessage =
      error && typeof error === 'object' && 'message' in error
        ? String(error.message)
        : 'An unexpected error occurred'

    // Network or server errors
    if (
      errorMessage.includes('fetch') ||
      errorMessage.includes('network') ||
      errorMessage.includes('timeout')
    ) {
      return (
        <PageStatus
          tone="warning"
          icon={<WifiOff size={22} />}
          title="Connection error"
          description="We're having trouble connecting to our servers. This might be a temporary issue."
          actions={
            <>
              <HomeButton />
              <Button onClick={handleRetry}>
                <RefreshCw size={16} aria-hidden />
                Try again
              </Button>
            </>
          }
        >
          <Alert intent="warning">
            <AlertDescription>
              {retryCount > 0
                ? `Attempt ${retryCount + 1} failed. Please try again.`
                : 'Please check your internet connection and try again.'}
            </AlertDescription>
          </Alert>
        </PageStatus>
      )
    }

    // 404 or page not found errors
    if (errorMessage.includes('not found') || errorMessage.includes('404')) {
      return (
        <PageStatus
          tone="info"
          icon={<SearchX size={22} />}
          title="Page not found"
          description="The page you're looking for doesn't exist or may have been moved."
          actions={
            <>
              <Button intent="secondary" onClick={() => router.back()}>
                <ArrowLeft size={16} aria-hidden />
                Go back
              </Button>
              <HomeButton intent="primary" />
            </>
          }
        >
          <p className="page-status__slug">
            Looked for <code>/pages/{slug}</code>
          </p>
        </PageStatus>
      )
    }

    // Generic error fallback
    return (
      <PageStatus
        tone="danger"
        icon={<TriangleAlert size={22} />}
        title="Something went wrong"
        description="We encountered an unexpected error while loading this page."
        actions={
          <>
            <HomeButton />
            <Button onClick={handleRetry}>
              <RefreshCw size={16} aria-hidden />
              Try again
            </Button>
          </>
        }
      >
        <Alert intent="danger">
          <AlertDescription className="text-mono">{errorMessage}</AlertDescription>
        </Alert>
      </PageStatus>
    )
  }

  // Handle case where page data is null/undefined
  if (!page) {
    return (
      <PageStatus
        tone="neutral"
        icon={<FileQuestion size={22} />}
        title="Page not available"
        description="This page exists but is currently not available for viewing."
        actions={
          <>
            <Button intent="secondary" onClick={() => router.back()}>
              <ArrowLeft size={16} aria-hidden />
              Go back
            </Button>
            <HomeButton intent="primary" />
          </>
        }
      />
    )
  }

  // Render the page with error boundary
  return (
    <ErrorBoundary
      fallback={
        <div className="page-status">
          <ErrorState
            title="This page couldn't be shown"
            description="Something in its content failed to render. Try again later, or head back home."
          />
        </div>
      }
    >
      <PageView page={page as VoloCmsKitContentsPageDto} />
    </ErrorBoundary>
  )
}

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: unknown) {
    const errorObj =
      error && typeof error === 'object' && 'message' in error
        ? (error as Error)
        : ({ message: String(error), name: 'Error' } as Error)
    return { hasError: true, error: errorObj }
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo) {
    console.error('PageView Error Boundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }

    return this.props.children
  }
}
