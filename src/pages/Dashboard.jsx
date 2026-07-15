import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CalendarDays, Film, Heart, Loader2, Sparkles, Ticket } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import { getBookings } from '../services/api.js'

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

function formatDateTime(booking) {
  const datePart = booking.showtime?.date ? String(booking.showtime.date) : ''
  const timePart = booking.showtime?.time ? String(booking.showtime.time) : ''
  if (datePart && timePart) return `${datePart} · ${timePart}`
  if (datePart) return datePart
  if (timePart) return timePart
  return booking.createdAt ? new Date(booking.createdAt).toLocaleString('en-IN') : 'Recently booked'
}

function bookingSeatText(seats = []) {
  if (!Array.isArray(seats) || seats.length === 0) return 'No seats'
  const preview = seats.slice(0, 3).map((seat) => seat.id).join(', ')
  return seats.length > 3 ? `${preview} +${seats.length - 3} more` : preview
}

function DashboardStat({ label, value, icon: Icon, hint }) {
  return (
    <div className="rounded-2xl border border-ink-line bg-white/5 p-4 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-paper/40">{label}</p>
          <p className="mt-2 font-display text-2xl tracking-wide text-paper">{value}</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-marquee-gold/10 text-marquee-gold">
          <Icon size={18} />
        </span>
      </div>
      {hint && <p className="mt-3 text-xs leading-relaxed text-paper/45">{hint}</p>}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { items: wishlistItems } = useWishlist()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadBookings() {
      setLoading(true)
      setError('')
      try {
        const res = await getBookings()
        if (!active) return
        setBookings(Array.isArray(res.bookings) ? res.bookings : [])
      } catch (err) {
        if (!active) return
        setError(err?.message || 'Could not load your bookings right now.')
        setBookings([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadBookings()
    return () => {
      active = false
    }
  }, [])

  const sortedBookings = useMemo(() => {
    return [...bookings].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
  }, [bookings])

  const totalSpend = useMemo(
    () => bookings.reduce((sum, booking) => sum + (booking.status === 'confirmed' ? Number(booking.totalAmount) || 0 : 0), 0),
    [bookings],
  )

  const confirmedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'confirmed'),
    [bookings],
  )

  const recentBookings = sortedBookings.slice(0, 4)
  const firstName = user?.name?.split(' ')?.[0] || 'there'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-ink-line bg-ink-card p-6 shadow-glow sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,200,87,0.18),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(255,67,101,0.12),transparent_24%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="chip w-fit border-marquee-gold/30 text-marquee-gold">
              <Sparkles size={13} /> Your dashboard
            </p>
            <h1 className="mt-3 font-display text-3xl tracking-wide text-paper sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/60 sm:text-base">
              Keep an eye on your bookings, revisit the films you saved, and jump back into the next
              show without changing how you already use TixSpot.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:w-[24rem]">
            <DashboardStat
              label="Bookings"
              value={bookings.length}
              icon={Ticket}
              hint="All confirmed and cancelled bookings tied to your account."
            />
            <DashboardStat
              label="Wishlist"
              value={wishlistItems.length}
              icon={Heart}
              hint="Movies you saved for later are still ready when you are."
            />
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <DashboardStat
          label="Confirmed"
          value={confirmedBookings.length}
          icon={Film}
          hint="Bookings that are still active and ready for showtime."
        />
        <DashboardStat
          label="Spend"
          value={formatCurrency(totalSpend)}
          icon={CalendarDays}
          hint="Total value of confirmed tickets in this account."
        />
        <DashboardStat
          label="Profile"
          value={user?.email ? 'Signed in' : 'Guest'}
          icon={Sparkles}
          hint={user?.email || 'No user context available.'}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
        <section className="rounded-3xl border border-ink-line bg-ink-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-paper/40">Recent activity</p>
              <h2 className="mt-1 font-display text-2xl tracking-wide text-paper">Your bookings</h2>
            </div>
            <Link
              to="/wishlist"
              className="inline-flex items-center gap-2 rounded-lg border border-ink-line px-3 py-2 text-sm text-paper/80 transition hover:border-marquee-gold/40 hover:text-marquee-gold"
            >
              Open wishlist <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-5">
            {loading ? (
              <div className="flex min-h-[12rem] items-center justify-center rounded-2xl border border-dashed border-ink-line bg-white/5">
                <Loader2 className="animate-spin text-marquee-gold" size={22} />
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-paper/75">
                {error}
              </div>
            ) : recentBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink-line bg-white/5 p-8 text-center">
                <p className="font-display text-2xl tracking-wide text-paper/70">No bookings yet</p>
                <p className="mt-2 text-sm text-paper/45">
                  Book a movie once and it will appear here with the rest of your account history.
                </p>
                <Link
                  to="/"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-marquee-gold px-4 py-2.5 text-sm font-semibold text-ink"
                >
                  Browse movies <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {recentBookings.map((booking) => (
                    <motion.article
                      key={booking.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-2xl border border-ink-line bg-white/5 p-4"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <Link
                            to={`/movie/${booking.movie?.id}`}
                            className="line-clamp-1 font-display text-xl tracking-wide text-paper transition hover:text-marquee-gold"
                          >
                            {booking.movie?.title || 'Untitled booking'}
                          </Link>
                          <p className="mt-1 text-sm text-paper/55">
                            {booking.theater?.name || 'Unknown theater'}
                            {booking.theater?.city ? ` · ${booking.theater.city}` : ''}
                          </p>
                          <p className="mt-1 text-xs text-paper/45">{formatDateTime(booking)}</p>
                        </div>

                        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] ${
                              booking.status === 'confirmed'
                                ? 'bg-emerald-500/10 text-emerald-300'
                                : 'bg-white/5 text-paper/50'
                            }`}
                          >
                            {booking.status}
                          </span>
                          <p className="font-mono text-sm text-marquee-gold">{booking.bookingCode}</p>
                          <p className="text-sm text-paper/80">{formatCurrency(booking.totalAmount)}</p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-paper/50">
                        <span className="rounded-full border border-ink-line px-2.5 py-1">
                          Seats: {bookingSeatText(booking.seats)}
                        </span>
                        <span className="rounded-full border border-ink-line px-2.5 py-1">
                          Showtime: {booking.showtime?.time || 'TBA'}
                        </span>
                        {booking.showtime?.format && (
                          <span className="rounded-full border border-ink-line px-2.5 py-1">
                            {booking.showtime.format}
                          </span>
                        )}
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        <aside className="rounded-3xl border border-ink-line bg-ink-card p-5 sm:p-6">
          <p className="text-xs uppercase tracking-[0.28em] text-paper/40">Quick profile</p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-paper">Account summary</h2>

          <div className="mt-5 space-y-3 rounded-2xl border border-ink-line bg-white/5 p-4 text-sm text-paper/75">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-paper/35">Name</p>
              <p className="mt-1 font-medium text-paper">{user?.name || 'Unknown user'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-paper/35">Email</p>
              <p className="mt-1 break-all font-medium text-paper">{user?.email || 'No email available'}</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-ink-line bg-white/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-paper/35">Saved movies</p>
                <p className="mt-1 font-display text-xl tracking-wide text-paper">{wishlistItems.length}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-neon-crimson/10 text-neon-crimson">
                <Heart size={18} />
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-paper/45">
              Your saved movies stay in sync with the existing wishlist feature, so you can jump back
              into them from anywhere in the app.
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <Link
              to="/wishlist"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-marquee-gold px-4 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110"
            >
              View wishlist <ArrowRight size={14} />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink-line px-4 py-2.5 text-sm font-semibold text-paper/85 transition hover:border-marquee-gold/40 hover:text-marquee-gold"
            >
              Continue browsing <ArrowRight size={14} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}