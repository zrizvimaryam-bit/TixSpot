import { Film } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-ink-line bg-ink-elevated">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-marquee-gold text-ink">
              <Film size={16} strokeWidth={2.5} />
            </span>
            <span className="font-display text-xl tracking-wide">
              Tix<span className="text-marquee-gold">Spot</span>
            </span>
          </div>
          <p className="text-center text-xs text-paper/40 sm:text-right">
            Showtimes update live from our catalogue partner. Seats and pricing are demo data
            for this build.
          </p>
        </div>
        <div className="mt-6 border-t border-ink-line pt-6 text-center text-xs text-paper/30">
          © {new Date().getFullYear()} TixSpot. Grab your seat before the lights go down.
        </div>
      </div>
    </footer>
  )
}
