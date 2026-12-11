import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface border border-border rounded-sm p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-amber-dark mx-auto mb-3" />
            <h1 className="font-display text-2xl font-bold text-charcoal mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              We could not complete that request. Please refresh the page or call Kaz on 07429 494
              921.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 bg-charcoal hover:bg-charcoal-light text-white font-display font-semibold uppercase tracking-wider text-sm px-5 py-2.5 rounded-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
