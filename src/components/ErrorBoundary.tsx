import { Component, type ReactNode } from 'react'

interface Props {
  onError?: (error: Error) => void
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  override componentDidCatch(error: Error): void {
    this.props.onError?.(error)
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-900">
          <p className="font-semibold">Unable to display the Loan EMI Calculator.</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-3 rounded-md bg-rose-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-800 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}