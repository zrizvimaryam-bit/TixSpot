import mongoose from 'mongoose'

const seatSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false },
)

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    bookingCode: { type: String, required: true, unique: true },
    movie: {
      id: { type: mongoose.Schema.Types.Mixed, required: true },
      title: { type: String, required: true },
      poster: { type: String, default: '' },
    },
    theater: {
      name: { type: String, required: true },
      city: { type: String, default: '' },
    },
    showtime: {
      time: { type: String, required: true },
      format: { type: String, default: '' },
      date: { type: String, default: '' },
    },
    // Identifies the exact showtime slot (see src/data/theaters.js) so a
    // cancelled booking can release its seats back to the seat-locking
    // system. Optional/backwards-compatible: older records simply won't
    // participate in seat release.
    showtimeId: { type: String, default: '' },
    seats: { type: [seatSchema], required: true },
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true },
)

export const Booking = mongoose.model('Booking', bookingSchema)
