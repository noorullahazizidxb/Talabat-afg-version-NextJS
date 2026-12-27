'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { primaryButton } from '../utils/ui'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  /** A change (e.g. a new address) clears the error. */
  resetKey?: string
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  }

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error, errorInfo: null }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ error, errorInfo })
    
    // You can also log the error to an error reporting service
    console.error('ErrorBoundary caught an error', error, errorInfo)
  }

  public componentDidUpdate(previous: Props): void {
    if (this.state.hasError && previous.resetKey !== this.props.resetKey) this.handleReset()
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null })
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div role="alert" className="flex flex-col items-center justify-center min-h-[400px] p-6 text-center">
          <div className="bg-red-500/10 p-3 rounded-full mb-4">
            <AlertTriangle className="h-8 w-8 text-red-700 dark:text-red-300" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Something went wrong
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-md mb-6">
            This page hit a problem. Try again, or reload if it keeps happening.
          </p>
          <button type="button" onClick={this.handleReset} className={primaryButton}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
          
          {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
            <details className="mt-6 text-left w-full max-w-2xl">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Error Details (Development Only)
              </summary>
              <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-4 rounded overflow-auto max-h-[300px]">
                {this.state.error?.toString()}
                <br />
                {this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
