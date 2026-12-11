import { Component } from 'react';
import { btn, btnDanger } from '../utils/styles.js';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  resetData = () => {
    localStorage.clear();
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        role="alert"
        className="mx-auto mt-16 max-w-md rounded-xl border border-red-300 p-6 text-center"
      >
        <h2 className="mb-2 text-lg font-semibold">Something went wrong</h2>
        <p className="mb-4 text-sm text-slate-700 dark:text-slate-300">
          {this.state.error.message}
        </p>
        <div className="flex justify-center gap-2">
          <button type="button" className={btn} onClick={() => this.setState({ error: null })}>
            Try again
          </button>
          <button type="button" className={btnDanger} onClick={this.resetData}>
            Reset trip data
          </button>
        </div>
      </div>
    );
  }
}
