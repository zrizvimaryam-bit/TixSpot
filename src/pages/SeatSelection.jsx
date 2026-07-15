import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Clock, Lock, MapPin, Ticket } from 'lucide-react'
import { fetchMovieById } from '../services/tmdb.js'
import { getSeatMapForShowtime, getShowtimeContext } from '../data/theaters.js'
import { createBooking, getSeatLocks, holdSeats as holdSeatsApi, releaseSeats as releaseSeatsApi } from '../services/api.js'
import ErrorPage from './ErrorPage.jsx'

const MAX_SEATS = 8
// How often we poll for seats other people are holding/booking. Kept short
// so a seat someone else just grabbed shows up as unavailable almost
// immediately, instead of leaving a window where two people could both
// think a seat is free.
const LOCK_POLL_MS = 2000

function formatCountdown(ms) {
  if (ms == null || ms <= 0) return '0:00'
  const totalSeconds = Math.ceil(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function SeatSelection() {
  const { id, showtimeId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [movie, setMovie] = useState(location.state?.movie || null)
  const [context, setContext] = useState(
    location.state?.theater && location.state?.showtime
      ? { theater: location.state.theater, showtime: location.state.showtime }
      : null,
  )
  const [selected, setSelected] = useState([])
  const [confirmed, setConfirmed] = useState(false)
  const [booking, setBooking] = useState(null)
  const [bookingError, setBookingError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // Live seat status coming from the server: seatId -> { status: 'held' |
  // 'booked', mine: boolean }. Merged with the seed-generated seat map below
  // so seats other people are actively holding/booking show up in real time.
  const [lockMap, setLockMap] = useState({})
  const [holdExpiresAt, setHoldExpiresAt] = useState(null)
  const [remainingHoldMs, setRemainingHoldMs] = useState(null)
  const [lockNotice, setLockNotice] = useState('')
  const [syncError, setSyncError] = useState('')
  const selectedRef = useRef(selected)
  // 'loading' | 'ok' | 'movie-error' | 'context-error'
  const [status, setStatus] = useState(movie && context ? 'ok' : 'loading')

  function loadMovie() {
    let active = true
    setStatus('loading')
    fetchMovieById(id).then((res) => {
      if (!active) return
      if (res.movie) setMovie(res.movie)
      else setStatus('movie-error')
    })
    return () => {
      active = false
    }
  }

  useEffect(() => {
    if (!movie) return loadMovie()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, movie])

  useEffect(() => {
    if (context || !movie) return
    const ctx = getShowtimeContext(showtimeId, movie.id, movie.price)
    if (ctx) {
      setContext({ theater: ctx.theater, showtime: ctx.showtime })
      setStatus('ok')
    } else {
      setStatus('context-error')
    }
  }, [context, movie, showtimeId])

  const seatRows = useMemo(() => {
    if (!context) return []
    return getSeatMapForShowtime(context.showtime.seed, context.showtime.basePrice)
  }, [context])

  // Keep a ref of the latest selection so the unmount cleanup below (which
  // only runs once) can still see whatever the user had selected last.
  useEffect(() => {
    selectedRef.current = selected
  }, [selected])

  // Poll the server for seats other people are holding or have booked, so
  // the seat map stays accurate if two people are browsing the same show at
  // once. Also refreshes immediately when the tab regains focus, since
  // browsers throttle setInterval in background tabs — without this, a tab
  // you switched away from can show stale lock state for a while after you
  // switch back to it.
  useEffect(() => {
    if (!context) return
    let active = true
    let consecutiveFailures = 0

    async function refreshLocks() {
      try {
        const res = await getSeatLocks(showtimeId)
        if (!active) return
        const map = {}
        for (const seat of res.seats || []) {
          map[seat.seatId] = { status: seat.status, mine: seat.mine }
        }
        setLockMap(map)
        consecutiveFailures = 0
        setSyncError('')
      } catch (error) {
        // Seat locking is a best-effort enhancement on top of the existing
        // booking flow, so one failed poll shouldn't interrupt anything.
        // But if it keeps failing (e.g. the session lost its identity),
        // surface it — silently showing stale/empty lock data is worse
        // than telling the person to refresh.
        consecutiveFailures += 1
        if (consecutiveFailures >= 3) {
          setSyncError(
            error?.message || 'Live seat availability may be out of date. Try refreshing the page.',
          )
        }
      }
    }

    refreshLocks()
    const interval = setInterval(refreshLocks, LOCK_POLL_MS)

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') refreshLocks()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      active = false
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [context, showtimeId])

  // Live countdown for the current hold; auto-clears the selection if it
  // ever expires (e.g. the tab was inactive long enough that the poll-based
  // renewal below didn't keep up).
  useEffect(() => {
    if (!holdExpiresAt) {
      setRemainingHoldMs(null)
      return
    }
    function tick() {
      const ms = new Date(holdExpiresAt).getTime() - Date.now()
      setRemainingHoldMs(ms > 0 ? ms : 0)
      if (ms <= 0) {
        setSelected([])
        setHoldExpiresAt(null)
        setLockNotice('Your held seats were released after 5 minutes of inactivity. Please reselect.')
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [holdExpiresAt])

  if (status === 'movie-error') {
    return <ErrorPage title="Couldn't load this show" onRetry={loadMovie} />
  }

  if (status === 'context-error') {
    return (
      <ErrorPage
        title="Showtime unavailable"
        message="This showtime no longer exists or the link is invalid. Pick a showtime from the movie page instead."
      />
    )
  }

  if (!movie || !context) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse px-4 py-16">
        <div className="h-64 w-full rounded-2xl bg-white/5" />
      </div>
    )
  }

  const { theater, showtime } = context
  const total = selected.reduce((sum, s) => sum + s.price, 0)

  // A seat's effective status folds together the static seed data (seats
  // simulated as already sold) with the live server lock state (seats
  // someone else is actively holding or has actually booked).
  function effectiveStatus(seat) {
    if (seat.taken) return 'taken'
    const lock = lockMap[seat.id]
    if (lock?.status === 'booked') return 'taken'
    if (lock?.status === 'held' && !lock.mine) return 'held-by-other'
    return 'available'
  }

  async function toggleSeat(seat, price) {
    const status = effectiveStatus(seat)
    if (status === 'taken' || status === 'held-by-other') return

    const isSelected = selected.some((s) => s.id === seat.id)

    if (isSelected) {
      setSelected((prev) => prev.filter((s) => s.id !== seat.id))
      releaseSeatsApi(showtimeId, [seat.id]).catch(() => {})
      return
    }

    if (selected.length >= MAX_SEATS) return

    setLockNotice('')
    try {
      const res = await holdSeatsApi(showtimeId, [seat.id])
      setSelected((prev) => {
        if (prev.some((s) => s.id === seat.id) || prev.length >= MAX_SEATS) return prev
        return [...prev, { id: seat.id, price }]
      })
      setLockMap((prev) => ({ ...prev, [seat.id]: { status: 'held', mine: true } }))
      if (res?.expiresAt) setHoldExpiresAt(res.expiresAt)
    } catch (error) {
      setLockMap((prev) => ({ ...prev, [seat.id]: { status: 'held', mine: false } }))
      setLockNotice(error.message || 'That seat was just taken by someone else. Please pick another.')
    }
  }

  function seatClasses(seat) {
    const status = effectiveStatus(seat)
    const isSelected = selected.some((s) => s.id === seat.id)
    if (status === 'taken') return 'seat cursor-not-allowed bg-white/5 text-paper/15'
    if (status === 'held-by-other') return 'seat cursor-not-allowed bg-amber-500/10 text-amber-400/50'
    if (isSelected) return 'seat cursor-pointer bg-marquee-gold text-ink shadow-glow'
    return 'seat cursor-pointer bg-white/10 text-paper/70 hover:bg-stub-teal/30 hover:text-stub-teal'
  }

  async function handleConfirm() {
    if (selected.length === 0 || submitting) return
    setSubmitting(true)
    setBookingError('')
    try {
      const res = await createBooking({
        movie: { id: movie.id, title: movie.title, poster: movie.poster || '' },
        theater: { name: theater.name, city: theater.city || '' },
        showtime: { time: showtime.time, format: showtime.format, date: showtime.date || '' },
        showtimeId,
        seats: selected,
      })
      setHoldExpiresAt(null)
      setBooking(res.booking)
      setConfirmed(true)
    } catch (error) {
      setBookingError(error.message || 'Could not confirm your booking. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="ticket p-0">
          <div className="flex flex-col items-center gap-2 bg-marquee-gold/10 px-6 py-8 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-marquee-gold text-ink">
              <Check size={22} strokeWidth={3} />
            </span>
            <h1 className="font-display text-2xl tracking-wide">Booking confirmed</h1>
            <p className="text-sm text-paper/50">Your seats are locked in. Enjoy the show!</p>
          </div>
          <div className="perforation" />
          <div className="space-y-3 p-6 text-sm">
            <div className="flex justify-between">
              <span className="text-paper/50">Movie</span>
              <span className="font-medium">{movie.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-paper/50">Theater</span>
              <span className="font-medium text-right">{theater.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-paper/50">Showtime</span>
              <span className="font-medium">{showtime.time} · {showtime.format}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-paper/50">Seats</span>
              <span className="font-mono font-medium">{selected.map((s) => s.id).join(', ')}</span>
            </div>
            <div className="flex justify-between border-t border-dashed border-ink-line pt-3 text-base">
              <span className="font-semibold">Total paid</span>
              <span className="font-mono font-bold text-marquee-gold">₹{total}</span>
            </div>
            {booking?.bookingCode && (
              <div className="flex justify-between border-t border-dashed border-ink-line pt-3">
                <span className="text-paper/50">Booking code</span>
                <span className="font-mono font-medium">{booking.bookingCode}</span>
              </div>
            )}
          </div>
          <div className="px-6 pb-6">
            <button
              onClick={() => navigate('/')}
              className="w-full rounded-lg bg-marquee-gold py-2.5 text-sm font-semibold text-ink"
            >
              Continue to Pay
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-5 flex items-center gap-1.5 text-sm text-paper/50 hover:text-paper"
      >
        <ArrowLeft size={15} /> Back to showtimes
      </button>

      <div className="mb-6 flex flex-col gap-2 rounded-xl border border-ink-line bg-ink-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl tracking-wide">{movie.title}</h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-paper/50">
            <span className="flex items-center gap-1">
              <MapPin size={12} /> {theater.name}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={12} /> {showtime.time} · {showtime.format}
            </span>
          </p>
        </div>
        <span className="chip w-fit">Max {MAX_SEATS} seats per booking</span>
      </div>

      {/* Screen */}
      <div className="mb-8">
        <div className="mx-auto h-2 w-full max-w-2xl rounded-full bg-gradient-to-r from-transparent via-marquee-gold/60 to-transparent shadow-glow" />
        <p className="mt-2 text-center text-xs uppercase tracking-widest2 text-paper/30">Screen</p>
      </div>

      {/* Seat matrix */}
      <div className="overflow-x-auto pb-4">
        <div className="mx-auto flex w-fit flex-col gap-1.5">
          {seatRows.map((row) => (
            <div key={row.row} className="flex items-center gap-1.5">
              <span className="w-5 shrink-0 text-center text-xs font-mono text-paper/30">{row.row}</span>
              <div className="flex gap-1.5">
                {row.seats.map((seat) => (
                  <div key={seat.id} className={seat.gap ? 'mr-3' : ''}>
                    <button
                      disabled={effectiveStatus(seat) !== 'available' && !selected.some((s) => s.id === seat.id)}
                      onClick={() => toggleSeat(seat, row.price)}
                      className={seatClasses(seat)}
                      title={`${seat.id} · ₹${row.price}${
                        effectiveStatus(seat) === 'taken'
                          ? ' · Taken'
                          : effectiveStatus(seat) === 'held-by-other'
                            ? ' · Being held by another user'
                            : ''
                      }`}
                    >
                      {seat.number}
                    </button>
                  </div>
                ))}
              </div>
              <span className="ml-2 hidden w-20 shrink-0 text-xs text-paper/30 sm:block">
                {row.label} · ₹{row.price}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-4 text-xs text-paper/50">
        <span className="flex items-center gap-1.5">
          <span className="seat h-4 w-4 bg-white/10" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="seat h-4 w-4 bg-marquee-gold" /> Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="seat h-4 w-4 bg-white/5 text-paper/15" /> Taken
        </span>
        <span className="flex items-center gap-1.5">
          <span className="seat h-4 w-4 bg-amber-500/10 text-amber-400/50" /> Held by another user
        </span>
      </div>
      {syncError && <p className="mt-2 text-center text-xs text-amber-400">{syncError}</p>}

      {/* Sticky summary bar */}
      <div className="sticky bottom-4 z-20 mx-auto max-w-3xl rounded-2xl border border-ink-line bg-ink-card/95 p-4 shadow-glow backdrop-blur">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-marquee-gold/15 text-marquee-gold">
              <Ticket size={18} />
            </span>
            <div>
              <p className="text-xs text-paper/40">
                {selected.length} seat{selected.length !== 1 ? 's' : ''} selected
              </p>
              <p className="font-mono text-lg font-bold text-marquee-gold">₹{total}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            {remainingHoldMs != null && selected.length > 0 && (
              <span className="flex items-center gap-1 text-xs text-paper/40">
                <Lock size={12} /> Held for {formatCountdown(remainingHoldMs)}
              </span>
            )}
            <button
              disabled={selected.length === 0 || submitting}
              onClick={handleConfirm}
              className="rounded-lg bg-marquee-gold px-6 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? 'Confirming…' : 'Confirm booking'}
            </button>
          </div>
        </div>
        {lockNotice && <p className="mt-3 text-center text-xs text-amber-400">{lockNotice}</p>}
        {bookingError && <p className="mt-3 text-center text-xs text-red-400">{bookingError}</p>}
      </div>
    </div>
  )
}
