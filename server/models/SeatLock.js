import mongoose from 'mongoose'

// Tracks the live status of a single seat within a single showtime, so two
// people can never end up booking the same seat. A doc is either:
//  - status "held": a temporary reservation while someone is checking out.
//    It expires (see expiresAt) if they never confirm, freeing the seat.
//  - status "booked": a permanent claim created once a booking succeeds.
// There is at most one doc per (showtimeId, seatId) pair.
const seatLockSchema = new mongoose.Schema(
  {
    showtimeId: { type: String, required: true, index: true },
    seatId: { type: String, required: true },
    holderId: { type: String, required: true },
    status: { type: String, enum: ['held', 'booked'], default: 'held' },
    // Only meaningful for "held" locks; null once a seat is "booked".
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true },
)

seatLockSchema.index({ showtimeId: 1, seatId: 1 }, { unique: true })

export const SeatLock = mongoose.model('SeatLock', seatLockSchema)
