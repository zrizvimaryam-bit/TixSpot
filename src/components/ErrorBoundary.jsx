import { Component } from 'react'
import ErrorPage from '../pages/ErrorPage.jsx'
import { logger } from '../utils/logger'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    // In a real deployment this is where we'd forward to an error-tracking
    // service (Sentry, etc). Locally, just surface it to the dev console.
    logger.error('[TixSpot] Unhandled UI error:', error, info?.componentStack)
  }

  handleRetry = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          title="Something went wrong"
          message="The app hit an unexpected error. Try again, and if it keeps happening let us know."
          onRetry={this.handleRetry}
        />
      )
    }
    return this.props.children
  }
}
