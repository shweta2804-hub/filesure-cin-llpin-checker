import { Component, type ReactNode } from 'react';

interface FeatureErrorBoundaryProps {
  featureId: string;
  children: ReactNode;
  fallbackMessage?: string;
}

interface FeatureErrorBoundaryState {
  hasError: boolean;
}

export class FeatureErrorBoundary extends Component<
  FeatureErrorBoundaryProps,
  FeatureErrorBoundaryState
> {
  override state: FeatureErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): FeatureErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    if (import.meta.env.DEV) {
      console.error(this.props.featureId, error.name);
    }
  }

  reset = (): void => {
    this.setState({ hasError: false });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="rounded-lg border border-border bg-white p-4 text-sm text-text-muted">
          <p>{this.props.fallbackMessage ?? 'This feature is unavailable right now.'}</p>
          <button type="button" className="btn btn-tertiary mt-2" onClick={this.reset}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
