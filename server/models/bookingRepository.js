import { Booking } from './Booking.js'
import { isMongoConnected } from '../config/db.js'

// In-memory fallback store, used only while MongoDB is unreachable. Kept
// private to this module so nothing outside the data layer can touch it
// directly — controllers only ever call the functions below. Mirrors the
// pattern in userRepository.js.
const memoryBookings = []

function generateBookingCode() {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `TXS-${Date.now().toString(36).toUpperCase()}-${random}`
}

export async function createBookingRecord({ userId, movie, theater, showtime, showtimeId, seats, totalAmount }) {
  const bookingCode = generateBookingCode()

  if (isMongoConnected()) {
    return Booking.create({ userId, bookingCode, movie, theater, showtime, showtimeId, seats, totalAmount })
  }

  const booking = {
    _id: `${Date.now()}-${memoryBookings.length + 1}`,
    userId,
    bookingCode,
    movie,
    theater,
    showtime,
    showtimeId: showtimeId || '',
    seats,
    totalAmount,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  }
  memoryBookings.push(booking)
  return booking
}

export async function findBookingsByUserId(userId) {
  if (isMongoConnected()) {
    return Booking.find({ userId }).sort({ createdAt: -1 })
  }
  return memoryBookings
    .filter((booking) => booking.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export async function findBookingById(bookingId) {
  if (isMongoConnected()) {
    return Booking.findById(bookingId).catch(() => null)
  }
  return memoryBookings.find((booking) => booking._id === bookingId) || null
}

export async function cancelBookingRecord(booking) {
  booking.status = 'cancelled'
  if (isMongoConnected()) return booking.save()
  return booking
}
