import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Search, MapPin, Ticket, TrendingUp, Clapperboard, Play, Star } from 'lucide-react'
import { fetchNowShowing, fetchTrending } from '../services/tmdb.js'
import { getTheatersForCity } from '../data/theaters.js'
import { useCity } from '../context/CityContext.jsx'
import MovieCarousel from '../components/MovieCarousel.jsx'
import PromoOffers from '../components/PromoOffers.jsx'
import AboutSection from '../components/AboutSection.jsx'

const HERO_ROTATE_MS = 6500

function SkeletonRow() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="ticket w-[42%] shrink-0 animate-pulse sm:w-[30%] md:w-[22%] lg:w-[16%]">
          <div className="aspect-[2/3] w-full rounded-t-[14px] bg-white/5" />
          <div className="perforation" />
          <div className="space-y-2 p-3">
            <div className="h-3 w-3/4 rounded bg-white/5" />
            <div className="h-2 w-1/2 rounded bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  )
}

const heroTextVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
}

const heroItemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const sectionReveal = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

export default function Home() {
  const { city, cities, setCity } = useCity()
  const [nowShowing, setNowShowing] = useState(null)
  const [trending, setTrending] = useState(null)
  const [query, setQuery] = useState('')
  const [heroTheaterCount, setHeroTheaterCount] = useState(0)
  const [heroIndex, setHeroIndex] = useState(0)
  const navigate = useNavigate()
  const heroRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()

  // Subtle mouse parallax: backdrop drifts least, the glow drifts most,
  // so the hero reads as having real depth rather than a flat poster.
  const [heroParallax, setHeroParallax] = useState({ backdrop: { x: 0, y: 0 }, glow: { x: 0, y: 0 } })

  function handleHeroMouseMove(e) {
    if (prefersReducedMotion) return
    const rect = heroRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = (e.clientX - rect.left) / rect.width - 0.5
    const cy = (e.clientY - rect.top) / rect.height - 0.5
    setHeroParallax({
      backdrop: { x: cx * 8, y: cy * 8 },
      glow: { x: cx * 20, y: cy * 20 },
    })
  }

  function handleHeroMouseLeave() {
    setHeroParallax({ backdrop: { x: 0, y: 0 }, glow: { x: 0, y: 0 } })
  }

  // Fixed particle positions so they don't reshuffle on re-render; kept few,
  // small, and low-opacity so they never compete with the movie art.
  const heroParticles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: `${(i * 41 + 6) % 100}%`,
        top: `${(i * 29 + 12) % 100}%`,
        size: 2 + (i % 3),
        duration: 16 + (i % 5) * 3,
        delay: -(i * 1.6),
      })),
    []
  )

  useEffect(() => {
    let active = true
    fetchNowShowing().then((res) => active && setNowShowing(res))
    fetchTrending().then((res) => active && setTrending(res))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    // just a small live-feeling stat for the hero
    setHeroTheaterCount(getTheatersForCity(city, 1).length * 6)
  }, [city])

  // Rotate through backdrops of the first few Now Showing titles for the
  // cinematic hero banner.
  const heroSlides = useMemo(() => {
    const source = nowShowing?.movies || []
    return source.filter((m) => m.backdrop).slice(0, 5)
  }, [nowShowing])

  useEffect(() => {
    if (heroSlides.length < 2) return
    const id = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroSlides.length)
    }, HERO_ROTATE_MS)
    return () => clearInterval(id)
  }, [heroSlides.length])

  useEffect(() => {
    setHeroIndex(0)
  }, [heroSlides.length])

  const activeHeroMovie = heroSlides[heroIndex]

  function submitSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div>
      {/* CINEMATIC HERO */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative h-[78vh] min-h-[560px] w-full overflow-hidden border-b border-ink-line sm:h-[85vh]"
      >
        {/* Rotating backdrop crossfade with slow Ken Burns zoom */}
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${heroParallax.backdrop.x}px, ${heroParallax.backdrop.y}px, 0)`,
          }}
        >
          <AnimatePresence mode="sync">
            {activeHeroMovie && (
              <motion.div
                key={activeHeroMovie.id}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: 'easeInOut' }}
              >
                <motion.img
                  src={activeHeroMovie.backdrop}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                  initial={{ scale: 1 }}
                  animate={{ scale: 1.12 }}
                  transition={{ duration: HERO_ROTATE_MS / 1000 + 1.2, ease: 'linear' }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cinematic gradients: bottom-to-top for text legibility + film grain texture */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/40 to-transparent" />
        <div
          className="absolute inset-0 opacity-40 mix-blend-overlay"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, rgba(255,200,87,0.08) 0px, rgba(255,200,87,0.08) 2px, transparent 2px, transparent 42px)',
          }}
        />

        {/* Radial glow, drifts fastest of the three layers for depth */}
        <div
          className="hero-glow"
          style={{
            transform: `translate3d(${heroParallax.glow.x}px, ${heroParallax.glow.y}px, 0)`,
          }}
          aria-hidden="true"
        />

        {/* Ambient floating particles: few, slow, low-opacity, GPU-only */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {heroParticles.map((p) => (
            <span
              key={p.id}
              className="hero-particle"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                animationDuration: `${p.duration}s`,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>

        <motion.div
          className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-14 pt-16 sm:px-6 sm:pb-20 lg:px-8"
          variants={heroTextVariants}
          initial="hidden"
          animate="show"
        >
          <motion.p
            variants={heroItemVariants}
            className="chip mb-4 w-fit border-marquee-gold/30 text-marquee-gold"
          >
            <Clapperboard size={13} /> Now booking in {city}
          </motion.p>

          <motion.h1
            variants={heroItemVariants}
            className="max-w-3xl font-display text-5xl leading-[0.95] tracking-wide text-paper sm:text-6xl lg:text-7xl"
          >
            Find the show.
            <br />
            <span className="text-marquee-gold">Pick your seat.</span>
          </motion.h1>

          <motion.p
            variants={heroItemVariants}
            className="mt-5 max-w-xl text-base text-paper/60 sm:text-lg"
          >
            TixSpot lines up every showtime across {heroTheaterCount || '20+'} screens in {city}
            {' '}so you go straight from search to seat.
          </motion.p>

          {activeHeroMovie && (
            <motion.div
              variants={heroItemVariants}
              className="mt-5 flex flex-wrap items-center gap-3 text-sm text-paper/70"
            >
              <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 backdrop-blur">
                <Play size={12} fill="currentColor" /> Featured: {activeHeroMovie.title}
              </span>
              {activeHeroMovie.rating > 0 && (
                <span className="flex items-center gap-1 font-mono text-marquee-gold">
                  <Star size={13} fill="currentColor" /> {activeHeroMovie.rating}
                </span>
              )}
            </motion.div>
          )}

          {/* Dashboard-style search bar */}
          <motion.form
            variants={heroItemVariants}
            onSubmit={submitSearch}
            className="mt-8 flex flex-col gap-2 rounded-2xl border border-ink-line bg-ink-card/80 p-2 shadow-glow backdrop-blur sm:flex-row sm:items-center"
          >
            <label className="flex items-center gap-2 rounded-xl px-3 py-2.5 sm:border-r sm:border-ink-line">
              <MapPin size={16} className="text-marquee-gold" />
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
            </label>
            <div className="flex flex-1 items-center gap-2 px-3 py-2.5">
              <Search size={16} className="text-paper/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by movie name, e.g. “Fighter”"
                className="w-full bg-transparent text-sm text-paper placeholder:text-paper/40 focus:outline-none"
              />
            </div>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="rounded-xl bg-marquee-gold px-6 py-2.5 text-sm font-semibold text-ink"
            >
              Search
            </motion.button>
          </motion.form>

          <motion.div variants={heroItemVariants} className="mt-4 flex flex-wrap gap-2">
            {['Action', 'Romance', 'Comedy', 'Thriller', 'Sci-Fi'].map((g) => (
              <button
                key={g}
                onClick={() => navigate(`/search?q=${encodeURIComponent(g)}`)}
                className="chip hover:border-marquee-gold/40 hover:text-marquee-gold"
              >
                {g}
              </button>
            ))}
          </motion.div>

          {/* Slide indicators */}
          {heroSlides.length > 1 && (
            <div className="mt-8 flex gap-1.5">
              {heroSlides.map((m, i) => (
                <button
                  key={m.id}
                  onClick={() => setHeroIndex(i)}
                  aria-label={`Show ${m.title}`}
                  className="group/dot relative h-1.5 w-8 overflow-hidden rounded-full bg-white/15"
                >
                  {i === heroIndex && (
                    <motion.span
                      key={heroIndex}
                      className="absolute inset-y-0 left-0 bg-marquee-gold"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: HERO_ROTATE_MS / 1000, ease: 'linear' }}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 sm:block"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1 }}
          aria-hidden="true"
        >
          <span className="relative block h-9 w-6 rounded-full border border-white/25">
            <motion.span
              className="absolute left-1/2 top-1.5 h-1 w-1 -translate-x-1/2 rounded-full bg-marquee-gold"
              animate={prefersReducedMotion ? {} : { y: [0, 10, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </span>
        </motion.div>
      </section>

      {/* PROMOTIONAL OFFERS */}
      <PromoOffers />

      {/* NOW SHOWING */}
      <motion.section
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionReveal}
      >
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest2 text-marquee-gold">In theaters</p>
            <h2 className="font-display text-3xl tracking-wide">Now Showing</h2>
          </div>
          <span className="hidden items-center gap-1.5 text-xs text-paper/40 sm:flex">
            <Ticket size={14} /> {nowShowing?.movies?.length || 0} titles · {city}
          </span>
        </div>
        {nowShowing?.source === 'fallback' && (
          <p className="mb-5 w-fit rounded-lg border border-marquee-gold/30 bg-marquee-gold/10 px-3 py-2 text-xs text-marquee-gold">
            Live catalogue is unreachable right now, showing our demo movie list instead.
          </p>
        )}
        {!nowShowing ? <SkeletonRow /> : <MovieCarousel movies={nowShowing.movies.slice(0, 12)} />}
      </motion.section>

      {/* TRENDING */}
      <section className="border-t border-ink-line bg-ink-elevated/60">
        <motion.div
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={sectionReveal}
        >
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest2 text-neon-crimson">This week</p>
              <h2 className="font-display text-3xl tracking-wide">Trending</h2>
            </div>
            <span className="hidden items-center gap-1.5 text-xs text-paper/40 sm:flex">
              <TrendingUp size={14} /> updated weekly
            </span>
          </div>
          {!trending ? <SkeletonRow /> : <MovieCarousel movies={trending.movies.slice(0, 8)} />}
        </motion.div>
      </section>

      {/* ABOUT TIXSPOT */}
      <AboutSection />
    </div>
  )
}
