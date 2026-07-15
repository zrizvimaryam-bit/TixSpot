import { Link } from 'react-router-dom'
import { Film } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-paper/30">
        <Film size={24} />
      </span>
      <h1 className="mt-4 font-display text-4xl tracking-wide">Reel not found</h1>
      <p className="mt-2 text-sm text-paper/50">This screen is empty. Let&apos;s get you back to the lobby.</p>
      <Link to="/" className="mt-5 rounded-lg bg-marquee-gold px-5 py-2.5 text-sm font-semibold text-ink">
        Back to home
      </Link>
    </div>
  )
}
