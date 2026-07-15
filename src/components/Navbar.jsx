import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Film, Heart, Menu, MapPin, Search, User, X, LogOut, ChevronDown, LayoutDashboard, Settings } from 'lucide-react'
import { FALLBACK_MOVIES } from '../data/fallbackMovies'
import { useAuth } from '../context/AuthContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import { useCity } from '../context/CityContext.jsx'
import { searchMovies } from '../services/tmdb.js'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { items } = useWishlist()
  const { city, setCity, cities } = useCity()
  const cityRef = useRef(null)
  const profileRef = useRef(null)
  const desktopSearchRef = useRef(null)
  const mobileSearchRef = useRef(null)
  const requestIdRef = useRef(0)

  function getLocalSuggestions(value) {
    const term = value.toLowerCase()
    if (!term) return []

    return FALLBACK_MOVIES.filter((movie) => {
      const title = movie.title.toLowerCase()
      const genres = (movie.genres || []).join(' ').toLowerCase()
      return title.includes(term) || genres.includes(term)
    }).slice(0, 6)
  }

  useEffect(() => {
    function onClick(e) {
      if (cityRef.current && !cityRef.current.contains(e.target)) setCityOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
      const clickedDesktopSearch = desktopSearchRef.current && desktopSearchRef.current.contains(e.target)
      const clickedMobileSearch = mobileSearchRef.current && mobileSearchRef.current.contains(e.target)
      if (!clickedDesktopSearch && !clickedMobileSearch) setSearchFocused(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  useEffect(() => {
    const value = query.trim()
    if (value.length < 2) {
      setSuggestions([])
      return
    }

    const localSuggestions = getLocalSuggestions(value)
    setSuggestions(localSuggestions)
    setSearchFocused(true)

    const requestId = ++requestIdRef.current
    const timer = setTimeout(async () => {
      try {
        const result = await searchMovies(value)
        if (requestIdRef.current !== requestId) return
        const combined = [...(result.movies || []), ...localSuggestions]
          .filter(
            (movie, index, list) =>
              index === list.findIndex((entry) => String(entry.id) === String(movie.id)),
          )
          .slice(0, 6)
        setSuggestions(combined)
      } catch {
        if (requestIdRef.current === requestId) setSuggestions(localSuggestions)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [query])

  function submitSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    setMenuOpen(false)
    setSearchFocused(false)
    setSuggestions([])
  }

  function openRelatedSearch(nextQuery) {
    const value = nextQuery.trim()
    if (!value) return
    setQuery(value)
    setMenuOpen(false)
    setSearchFocused(false)
    setSuggestions([])
    navigate(`/search?q=${encodeURIComponent(value)}`)
  }

  function renderSuggestionList() {
    if (!searchFocused || query.trim().length < 2 || suggestions.length === 0) return null

    return (
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.15 }}
        className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-ink-line bg-ink-card shadow-glow"
      >
        <div className="border-b border-ink-line/70 px-3 py-2 text-[11px] uppercase tracking-[0.22em] text-paper/40">
          Related searches
        </div>
        <div className="max-h-72 overflow-auto p-2">
          {suggestions.map((movie) => (
            <button
              key={movie.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => openRelatedSearch(movie.title)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-white/5"
            >
              <div className="flex h-10 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/5 text-[10px] uppercase tracking-[0.18em] text-paper/35">
                {movie.poster ? (
                  <img src={movie.poster} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  'No art'
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-paper">{movie.title}</p>
                <p className="truncate text-xs text-paper/45">
                  {[movie.year, movie.type].filter(Boolean).join(' • ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      </motion.div>
    )
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink-line bg-ink/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2" onClick={() => setMenuOpen(false)}>
          <motion.span
            whileHover={{ rotate: -8, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-marquee-gold text-ink"
          >
            <Film size={18} strokeWidth={2.5} />
          </motion.span>
          <span className="font-display text-2xl tracking-wide text-paper">
            Tix<span className="text-marquee-gold">Spot</span>
          </span>
        </Link>

        {/* City selector - desktop */}
        <div className="relative hidden shrink-0 md:block" ref={cityRef}>
          <button
            onClick={() => setCityOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded-lg border border-ink-line px-3 py-2 text-sm text-paper/80 transition hover:border-white/20 hover:text-paper"
          >
            <MapPin size={15} className="text-marquee-gold" />
            {city}
            <ChevronDown size={14} className={`transition ${cityOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {cityOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute left-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-lg border border-ink-line bg-ink-card shadow-glow"
              >
                {cities.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCity(c)
                      setCityOpen(false)
                    }}
                    className={`block w-full px-4 py-2.5 text-left text-sm transition hover:bg-white/5 ${
                      c === city ? 'text-marquee-gold' : 'text-paper/80'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Search - desktop */}
        <form onSubmit={submitSearch} className="hidden flex-1 md:block">
          <div ref={desktopSearchRef} className="relative max-w-md">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper/40" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSearchFocused(true)
              }}
              onFocus={() => setSearchFocused(true)}
              type="search"
              aria-label="Search movies"
              placeholder="Search movies, in any theater..."
              className="w-full rounded-lg border border-ink-line bg-white/5 py-2 pl-9 pr-3 text-sm text-paper placeholder:text-paper/40 focus:border-marquee-gold/50 focus:outline-none"
            />
            <AnimatePresence>{renderSuggestionList()}</AnimatePresence>
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/wishlist"
            className="relative hidden rounded-lg p-2 text-paper/80 transition hover:bg-white/5 hover:text-neon-crimson sm:flex"
            aria-label="Wishlist"
          >
            <Heart size={20} />
            {items.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-neon-crimson text-[10px] font-bold text-paper">
                {items.length}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative hidden sm:block" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg border border-ink-line px-3 py-2 text-sm text-paper/90 hover:border-white/20"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-marquee-gold/20 text-xs font-bold text-marquee-gold">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </span>
                {user.name?.split(' ')[0]}
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-lg border border-ink-line bg-ink-card shadow-glow"
                  >
                    <Link
                      to="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-paper/80 hover:bg-white/5"
                    >
                      <Settings size={14} /> Settings
                    </Link>
                      <Link
                        to="/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-paper/80 hover:bg-white/5"
                      >
                        <LayoutDashboard size={14} /> Dashboard
                      </Link>
                    <button
                      onClick={() => {
                        logout()
                        setProfileOpen(false)
                        navigate('/')
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-paper/80 hover:bg-white/5"
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-1.5 rounded-lg bg-marquee-gold px-4 py-2 text-sm font-semibold text-ink transition hover:brightness-110 sm:flex"
            >
              <User size={16} /> Sign in
            </Link>
          )}

          <button
            className="rounded-lg p-2 text-paper hover:bg-white/5 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'open'}
                initial={{ rotate: -45, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 45, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex"
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-ink-line md:hidden"
          >
            <div className="px-4 pb-5 pt-3">
            <form onSubmit={submitSearch} className="mb-3">
              <div ref={mobileSearchRef} className="relative">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper/40" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setSearchFocused(true)
                  }}
                  onFocus={() => setSearchFocused(true)}
                  type="search"
                  aria-label="Search movies"
                  placeholder="Search movies..."
                  className="w-full rounded-lg border border-ink-line bg-white/5 py-2.5 pl-9 pr-3 text-sm text-paper placeholder:text-paper/40 focus:border-marquee-gold/50 focus:outline-none"
                />
                <AnimatePresence>{renderSuggestionList()}</AnimatePresence>
              </div>
            </form>

            <p className="mb-2 text-xs uppercase tracking-widest2 text-paper/40">City</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {cities.map((c) => (
                <button
                  key={c}
                  onClick={() => setCity(c)}
                  className={`rounded-full border px-3 py-1.5 text-xs ${
                    c === city
                      ? 'border-marquee-gold bg-marquee-gold/10 text-marquee-gold'
                      : 'border-ink-line text-paper/70'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              {user && (
                <>
                  <Link
                    to="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg border border-ink-line px-4 py-2.5 text-sm text-paper/90"
                  >
                    <Settings size={16} /> Settings
                  </Link>
                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg border border-ink-line px-4 py-2.5 text-sm text-paper/90"
                  >
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                </>
              )}
              <Link
                to="/wishlist"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg border border-ink-line px-4 py-2.5 text-sm text-paper/90"
              >
                <Heart size={16} /> Wishlist ({items.length})
              </Link>
              {user ? (
                <button
                  onClick={() => {
                    logout()
                    setMenuOpen(false)
                    navigate('/')
                  }}
                  className="flex items-center gap-2 rounded-lg border border-ink-line px-4 py-2.5 text-left text-sm text-paper/90"
                >
                  <LogOut size={16} /> Sign out ({user.name?.split(' ')[0]})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-marquee-gold px-4 py-2.5 text-sm font-semibold text-ink"
                >
                  <User size={16} /> Sign in
                </Link>
              )}
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </header>
  )
}
