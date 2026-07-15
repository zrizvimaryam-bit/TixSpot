import {
  createBookingRecord,
  findBookingsByUserId,
  findBookingById,
  cancelBookingRecord,
} from '../models/bookingRepository.js'
import { confirmSeats, releaseBookedSeats } from '../models/seatLockRepository.js'

const MAX_SEATS = 8

function toPublicBooking(booking) {
  return {
    id: booking._id,
    bookingCode: booking.bookingCode,
    movie: booking.movie,
    theater: booking.theater,
    showtime: booking.showtime,
    showtimeId: booking.showtimeId || '',
    seats: booking.seats,
    totalAmount: booking.totalAmount,
    status: booking.status,
    createdAt: booking.createdAt,
  }
}

function validateBookingPayload(body) {
  const { movie, theater, showtime, seats } = body || {}

  if (!movie?.id || !movie?.title) {
    return 'Movie details (id, title) are required.'
  }
  if (!theater?.name) {
    return 'Theater details are required.'
  }
  if (!showtime?.time) {
    return 'Showtime details are required.'
  }
  if (!Array.isArray(seats) || seats.length === 0) {
    return 'At least one seat must be selected.'
  }
  if (seats.length > MAX_SEATS) {
    return `A maximum of ${MAX_SEATS} seats can be booked at once.`
  }
  const seatsValid = seats.every(
    (seat) => seat && typeof seat.id === 'string' && Number.isFinite(Number(seat.price)) && Number(seat.price) >= 0,
  )
  if (!seatsValid) {
    return 'Each seat requires a valid id and price.'
  }

  return null
}

export async function createBooking(req, res) {
  try {
    const validationError = validateBookingPayload(req.body)
    if (validationError) {
      return res.status(400).json({ ok: false, error: validationError })
    }

    const { movie, theater, showtime, seats, showtimeId } = req.body
    const normalizedSeats = seats.map((seat) => ({ id: String(seat.id), price: Number(seat.price) }))
    const totalAmount = normalizedSeats.reduce((sum, seat) => sum + seat.price, 0)
    const holderId = String(req.user._id)

    // Actually claim the seats before persisting the booking, so two people
    // confirming the same seat at (almost) the same time can't both
    // succeed — this is the real double-booking guard, the seat map's
    // "taken" flag is only ever a starting simulation. Skips the check (but
    // still books) if no showtimeId is provided, so this stays backwards
    // compatible with any other caller that doesn't send one.
    if (showtimeId) {
      const claim = await confirmSeats({
        showtimeId: String(showtimeId),
        seatIds: normalizedSeats.map((seat) => seat.id),
        holderId,
      })
      if (!claim.ok) {
        return res.status(409).json({
          ok: false,
          error: 'Some of the selected seats were just booked by someone else. Please choose different seats.',
          conflicts: claim.conflicts,
        })
      }
    }

    const booking = await createBookingRecord({
      userId: holderId,
      movie: { id: movie.id, title: movie.title, poster: movie.poster || '' },
      theater: { name: theater.name, city: theater.city || '' },
      showtime: { time: showtime.time, format: showtime.format || '', date: showtime.date || '' },
      showtimeId: showtimeId ? String(showtimeId) : '',
      seats: normalizedSeats,
      totalAmount,
    })

    return res.status(201).json({ ok: true, booking: toPublicBooking(booking) })
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Unable to create booking.' })
  }
}

export async function getMyBookings(req, res) {
  try {
    const bookings = await findBookingsByUserId(String(req.user._id))
    return res.json({ ok: true, bookings: bookings.map(toPublicBooking) })
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Unable to load bookings.' })
  }
}

export async function getBooking(req, res) {
  try {
    const booking = await findBookingById(req.params.bookingId)
    if (!booking || String(booking.userId) !== String(req.user._id)) {
      return res.status(404).json({ ok: false, error: 'Booking not found.' })
    }
    return res.json({ ok: true, booking: toPublicBooking(booking) })
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Unable to load booking.' })
  }
}

export async function cancelBooking(req, res) {
  try {
    const booking = await findBookingById(req.params.bookingId)
    if (!booking || String(booking.userId) !== String(req.user._id)) {
      return res.status(404).json({ ok: false, error: 'Booking not found.' })
    }
    if (booking.status === 'cancelled') {
      return res.json({ ok: true, booking: toPublicBooking(booking) })
    }

    const cancelled = await cancelBookingRecord(booking)

    if (booking.showtimeId) {
      await releaseBookedSeats({
        showtimeId: booking.showtimeId,
        seatIds: (booking.seats || []).map((seat) => seat.id),
      })
    }

    return res.json({ ok: true, booking: toPublicBooking(cancelled) })
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Unable to cancel booking.' })
  }
}
