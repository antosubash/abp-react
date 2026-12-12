'use client'

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@nuvui/react'
import { Home, RefreshCw, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import { Component, type ErrorInfo, type ReactNode } from 'react'
import './states.css'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class AdminErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Admin Error Boundary caught an error:', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="state state--boundary">
        <Card className="state__card">
          <CardHeader>
            <CardTitle className="cluster">
              <TriangleAlert size={20} aria-hidden className="state__danger-icon" />
              This page ran into a problem
            </CardTitle>
            <CardDescription>
              It may be the network, your session, or a hiccup on the server.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {this.state.error && (
              <Alert intent="danger">
                <AlertTitle>Error details</AlertTitle>
                <AlertDescription className="text-mono">
                  {this.state.error.message || 'Unknown error'}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
          <CardFooter className="cluster">
            <Button onClick={this.handleRetry}>
              <RefreshCw size={16} aria-hidden />
              Try again
            </Button>
            <Button asChild intent="secondary">
              <Link href="/">
                <Home size={16} aria-hidden />
                Go home
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }
}
