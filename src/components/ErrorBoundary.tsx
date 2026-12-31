import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('BottleWise UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-screen">
          <div className="error-card">
            <span className="icon-tile icon-tile--danger" aria-hidden="true">
              <AlertTriangle size={24} />
            </span>
            <h1>Something went wrong</h1>
            <p>
              The page hit an unexpected error. Your saved answers live in this
              browser and were not intentionally cleared.
            </p>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload BottleWise
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
