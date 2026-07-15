import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Heart, MapPin, Play, Star, Users, X } from 'lucide-react'
import { fetchMovieById } from '../services/tmdb.js'
import { getTheatersForCity } from '../data/theaters.js'
import { useCity } from '../context/CityContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import MovieCarousel from '../components/MovieCarousel.jsx'
import ErrorPage from './ErrorPage.jsx'

export default function MovieDetails() {
  const { id } = useParams()
  const { city, cities, setCity } = useCity()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [movie, setMovie] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [dayIndex, setDayIndex] = useState(0)
  const [posterFailed, setPosterFailed] = useState(false)
  const [backdropFailed, setBackdropFailed] = useState(false)
  const [trailerOpen, setTrailerOpen] = useState(false)

  function loadMovie() {
    let active = true
    setMovie(null)
    setNotFound(false)
    setLoadError(false)
    fetchMovieById(id)
      .then((res) => {
        if (!active) return
        if (!res.movie) setNotFound(true)
        else setMovie(res.movie)
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
    return () => {
      active = false
    }
  }

  useEffect(() => {
    return loadMovie()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const days = Array.from({ length: 5 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })

  if (loadError) {
    return <ErrorPage title="Couldn't load this show" onRetry={loadMovie} />
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="font-display text-3xl">Show not found</h1>
        <p className="mt-2 text-sm text-paper/50">This title isn&apos;t in our catalogue.</p>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse px-4 py-12">
        <div className="aspect-video w-full rounded-2xl bg-white/5" />
      </div>
    )
  }

  const theaters = getTheatersForCity(city, movie.id, movie.price)
  const wishlisted = isWishlisted(movie.id)

  function handleSelectShowtime(theater, showtime) {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/movie/${movie.id}/seats/${showtime.id}` } } })
      return
    }
    navigate(`/movie/${movie.id}/seats/${showtime.id}`, {
      state: {
        movie,
        theater,
        showtime,
      },
    })
  }

  return (
    <div>
      {/* Backdrop hero */}
      <div className="relative h-56 w-full overflow-hidden sm:h-72 md:h-96">
        {movie.backdrop && !backdropFailed && (
          <motion.img
            src={movie.backdrop}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="h-full w-full object-cover object-top opacity-40"
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.4 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />

        {movie.trailerKey && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setTrailerOpen(true)}
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-marquee-gold px-4 py-2 text-sm font-semibold text-ink shadow-glow sm:bottom-6 sm:right-6"
          >
            <Play size={15} fill="currentColor" /> Watch Trailer
          </motion.button>
        )}
      </div>

      {/* Trailer modal */}
      <AnimatePresence>
        {trailerOpen && movie.trailerKey && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTrailerOpen(false)}
          >
            <motion.div
              className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-xl border border-ink-line bg-ink shadow-glow"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setTrailerOpen(false)}
                aria-label="Close trailer"
                className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-paper hover:bg-black/80"
              >
                <X size={16} />
              </button>
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${movie.trailerKey}?autoplay=1&rel=0`}
                title={`${movie.title} trailer`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto -mt-24 max-w-7xl px-4 pb-16 sm:-mt-32 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row">
          {/* Poster */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="ticket w-40 shrink-0 sm:w-52"
          >
            {movie.poster && !posterFailed ? (
              <img
                src={movie.poster}
                alt={movie.title}
                referrerPolicy="no-referrer"
                onError={() => setPosterFailed(true)}
                className="aspect-[2/3] w-full rounded-t-[14px] object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] w-full items-center justify-center rounded-t-[14px] bg-ink-card px-3 text-center text-xs text-paper/30">
                {movie.title}
              </div>
            )}
            <div className="perforation" />
            <div className="p-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => toggleWishlist(movie)}
                className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  wishlisted
                    ? 'border-neon-crimson/40 bg-neon-crimson/10 text-neon-crimson'
                    : 'border-ink-line text-paper/70 hover:border-neon-crimson/40 hover:text-neon-crimson'
                }`}
              >
                <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
                {wishlisted ? 'In wishlist' : 'Add to wishlist'}
              </motion.button>
            </div>
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            className="flex-1 pt-2"
          >
            <h1 className="font-display text-4xl tracking-wide sm:text-5xl">{movie.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-paper/60">
              {movie.rating > 0 && (
                <span className="flex items-center gap-1 font-mono text-marquee-gold">
                  <Star size={14} fill="currentColor" /> {movie.rating}
                </span>
              )}
              {movie.duration && (
                <span className="flex items-center gap-1">
                  <Clock size={14} /> {movie.duration}
                </span>
              )}
              <span>{(movie.genres || []).join(' · ')}</span>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-paper/60">{movie.overview}</p>
          </motion.div>
        </div>

        {/* Cast */}
        {movie.cast?.length > 0 && (
          <motion.section
            className="mt-12"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <div className="mb-5 flex items-center gap-2">
              <Users size={18} className="text-marquee-gold" />
              <h2 className="font-display text-2xl tracking-wide">Cast</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {movie.cast.map((person, i) => (
                <motion.div
                  key={person.id ?? `${person.name}-${i}`}
                  className="flex w-24 shrink-0 flex-col items-center text-center sm:w-28"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.04 }}
                >
                  <div className="mb-2 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-ink-line bg-ink-card sm:h-24 sm:w-24">
                    {person.photo ? (
                      <img
                        src={person.photo}
                        alt={person.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-lg text-paper/30">
                        {person.name?.[0]?.toUpperCase() || '?'}
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-1 text-xs font-semibold text-paper">{person.name}</p>
                  {person.character && (
                    <p className="line-clamp-1 text-[11px] text-paper/45">{person.character}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Showtimes */}
        <motion.section
          className="mt-12"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl tracking-wide">Showtimes</h2>
            <div className="flex items-center gap-2 rounded-lg border border-ink-line px-3 py-2">
              <MapPin size={15} className="text-marquee-gold" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-transparent text-sm text-paper focus:outline-none"
              >
                {cities.map((c) => (
                  <option key={c} value={c} className="bg-ink-card">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
            {days.map((d, i) => (
              <button
                key={i}
                onClick={() => setDayIndex(i)}
                className={`flex min-w-[64px] flex-col items-center rounded-xl border px-3 py-2 text-xs transition ${
                  i === dayIndex
                    ? 'border-marquee-gold bg-marquee-gold/10 text-marquee-gold'
                    : 'border-ink-line text-paper/60'
                }`}
              >
                <span className="font-semibold">
                  {i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' })}
                </span>
                <span>{d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {theaters.map((theater) => (
              <div key={theater.id} className="rounded-xl border border-ink-line bg-ink-card p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-1">
                  <h3 className="font-semibold text-paper">{theater.name}</h3>
                  <span className="text-xs text-paper/40">{theater.distanceKm} km away</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {theater.showtimes.map((st) => (
                    <button
                      key={st.id}
                      onClick={() => handleSelectShowtime(theater, st)}
                      className="group flex flex-col items-center rounded-lg border border-stub-teal/30 bg-stub-teal/5 px-3 py-2 text-xs transition hover:border-stub-teal hover:bg-stub-teal/15"
                    >
                      <span className="font-mono font-semibold text-paper group-hover:text-stub-teal">
                        {st.time}
                      </span>
                      <span className="mt-0.5 text-paper/40">{st.format} · from ₹{st.basePrice}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Recommendations */}
        {movie.recommendations?.length > 0 && (
          <motion.section
            className="mt-14"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <h2 className="mb-5 font-display text-2xl tracking-wide">More Like This</h2>
            <MovieCarousel movies={movie.recommendations} />
          </motion.section>
        )}
      </div>
    </div>
  )
}
