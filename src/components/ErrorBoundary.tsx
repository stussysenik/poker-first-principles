import { Component } from 'react';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Portfolio must not white-screen: isolate crashes per view. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.error('[trainer] view crashed:', error);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="pa4 tc bg-dark-red white br3 ma3" role="alert">
          <h2 className="f4">Something mis-dealt.</h2>
          <p className="f6">{this.state.error.message}</p>
          <button
            className="btn-ghost mt3"
            onClick={() => this.setState({ error: null })}
            type="button"
          >
            Reset view
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
