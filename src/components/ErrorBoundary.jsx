import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('FileSure Company Search error:', error)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center px-4 text-slate-900">
          <div className="w-full max-w-md rounded-lg border border-rose-200 bg-white p-6 text-center shadow-[0_6px_20px_-6px_rgba(15,31,61,0.12)]">
            <h1 className="text-lg font-semibold tracking-tight text-[#0f1f3d]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              We couldn&apos;t display the company search results. Please reload
              the page and try again.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex h-9 items-center rounded-md bg-gradient-to-r from-[#162a52] to-[#283c82] px-4 text-sm font-medium text-white shadow-xs transition-colors hover:from-[#102040] hover:to-[#213370] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/35"
            >
              Reload page
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
