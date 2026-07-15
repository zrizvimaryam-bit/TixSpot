import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext.jsx'
import MovieCard from '../components/MovieCard.jsx'

export default function Wishlist() {
  const { items } = useWishlist()

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="flex items-center gap-2 text-xs uppercase tracking-widest2 text-neon-crimson">
        <Heart size={13} /> Saved for later
      </p>
      <h1 className="mt-1 font-display text-3xl tracking-wide">Your Wishlist</h1>

      {items.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-paper/30">
            <Heart size={24} />
          </span>
          <p className="mt-4 font-display text-2xl text-paper/70">Nothing saved yet</p>
          <p className="mt-2 max-w-sm text-sm text-paper/40">
            Tap the heart on any movie to keep it here until you&apos;re ready to book.
          </p>
          <Link
            to="/"
            className="mt-5 rounded-lg bg-marquee-gold px-5 py-2.5 text-sm font-semibold text-ink"
          >
            Browse Now Showing
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </div>
  )
}
