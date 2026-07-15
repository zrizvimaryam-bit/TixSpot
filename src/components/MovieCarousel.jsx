import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import MovieCard from './MovieCard.jsx'

/**
 * Netflix-style horizontally scrolling row of MovieCards.
 * Keeps the exact same MovieCard component/behavior (wishlist, links, etc.)
 * — this only changes the layout from a wrapping grid to a scroll-snapped row
 * with hover-revealed arrow controls.
 */
export default function MovieCarousel({ movies = [], cardWidthClass = 'w-[42%] sm:w-[30%] md:w-[22%] lg:w-[16%]' }) {
  const trackRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  function updateScrollState() {
    const el = trackRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 8)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }

  useEffect(() => {
    updateScrollState()
    const el = trackRef.current
    if (!el) return
    el.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)
    return () => {
      el.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movies])

  function scrollByAmount(dir) {
    const el = trackRef.current
    if (!el) return
    const amount = el.clientWidth * 0.85 * dir
    el.scrollBy({ left: amount, behavior: 'smooth' })
  }

  if (!movies.length) return null

  return (
    <div className="group/carousel relative">
      {/* Left arrow */}
      {canScrollLeft && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => scrollByAmount(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-0 z-20 hidden h-full w-12 items-center justify-center bg-gradient-to-r from-ink via-ink/80 to-transparent text-paper opacity-0 transition-opacity duration-200 group-hover/carousel:opacity-100 sm:flex"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-card/90 shadow-glow">
            <ChevronLeft size={18} />
          </span>
        </motion.button>
      )}

      {/* Right arrow */}
      {canScrollRight && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => scrollByAmount(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-0 z-20 hidden h-full w-12 items-center justify-center bg-gradient-to-l from-ink via-ink/80 to-transparent text-paper opacity-0 transition-opacity duration-200 group-hover/carousel:opacity-100 sm:flex"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-card/90 shadow-glow">
            <ChevronRight size={18} />
          </span>
        </motion.button>
      )}

      <div
        ref={trackRef}
        className="scrollbar-none flex gap-4 overflow-x-auto scroll-smooth pb-4 pt-1"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {movies.map((m, i) => (
          <div
            key={m.id}
            className={`shrink-0 ${cardWidthClass}`}
            style={{ scrollSnapAlign: 'start' }}
          >
            <MovieCard movie={m} index={i} />
          </div>
        ))}
      </div>
    </div>
  )
}
