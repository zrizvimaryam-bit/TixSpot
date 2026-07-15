import { Link } from 'react-router-dom'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function ErrorPage({
  title = 'Something went wrong',
  message = "We hit a snag loading this page. It's not you — try again in a moment.",
  onRetry,
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-neon-crimson/10 text-neon-crimson">
        <AlertTriangle size={24} />
      </span>
      <h1 className="mt-4 font-display text-4xl tracking-wide">{title}</h1>
      <p className="mt-2 text-sm text-paper/50">{message}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1.5 rounded-lg bg-marquee-gold px-5 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110"
          >
            <RefreshCw size={14} /> Try again
          </button>
        )}
        <Link
          to="/"
          className="rounded-lg border border-ink-line px-5 py-2.5 text-sm font-semibold text-paper/80 transition hover:border-white/20 hover:text-paper"
        >
          Back to home
        </Link>
      </div>
    </div>
  )
}
