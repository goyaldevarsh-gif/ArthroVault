import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    const chunk = /dynamically imported module|Loading chunk|Failed to fetch/i.test(this.state.error.message);
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center p-6 text-center">
        <p className="text-lg font-semibold">Something went wrong</p>
        <p className="mt-2 text-[14px] muted">
          {chunk ? 'This page could not be loaded. If you are offline, it may not have been cached yet. Reload when back online.' : this.state.error.message}
        </p>
        <div className="mt-5 flex gap-2">
          <button className="btn-primary" onClick={() => window.location.reload()}>Reload</button>
          <a className="btn-ghost" href="#/" onClick={() => this.setState({ error: undefined })}>Home</a>
        </div>
      </div>
    );
  }
}
