import React from 'react';
import { Link } from 'react-router-dom';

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
    return { hasError: true, message: error?.message || 'Unexpected interface error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section-pad">
          <div className="container gg-empty-state">
            <span className="editorial-eyebrow">Recovery</span>
            <h1>Something paused unexpectedly</h1>
            <p>{this.state.message}</p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
              >
                Return Home
              </button>
              <Link
                to="/new-arrivals"
                className="btn-secondary"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                New Arrivals
              </Link>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
