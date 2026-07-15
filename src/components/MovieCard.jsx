import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Star } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext.jsx'

export default function MovieCard({ movie, index = 0 }) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(movie.id)
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <motion.div
      className="ticket group flex flex-col"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04, ease: 'easeOut' }}
      whileHover={{ y: -6, scale: 1.03 }}
      style={{ willChange: 'transform' }}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-t-[14px]">
        <Link to={`/movie/${movie.id}`}>
          {movie.poster && !imgFailed ? (
            <motion.img
              src={movie.poster}
              alt={movie.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-ink-card px-3 text-center text-xs text-paper/30">
              {movie.title}
            </div>
          )}
        </Link>
        <motion.button
          onClick={(e) => {
            e.preventDefault()
            toggleWishlist(movie)
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          whileTap={{ scale: 0.85 }}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur transition-colors ${
            wishlisted ? 'bg-neon-crimson text-paper' : 'bg-black/50 text-paper/80 hover:text-neon-crimson'
          }`}
        >
          <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
        </motion.button>
        {movie.rating > 0 && (
          <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-xs font-mono text-marquee-gold backdrop-blur">
            <Star size={11} fill="currentColor" /> {movie.rating}
          </span>
        )}
      </div>

      <div className="perforation" />

      <Link to={`/movie/${movie.id}`} className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-1 font-semibold text-paper">{movie.title}</h3>
        <p className="line-clamp-1 text-xs text-paper/50">
          {(movie.genres || []).join(' · ') || 'Feature'}
        </p>
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-xs text-paper/40">{movie.duration || '—'}</span>
          <span className="font-mono text-sm font-semibold text-marquee-gold">
            from ₹{movie.price}
          </span>
        </div>
      </Link>
    </motion.div>
  )
}
