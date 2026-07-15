import { SeatLock } from './SeatLock.js'
import { isMongoConnected } from '../config/db.js'

// In-memory fallback store, used only while MongoDB is unreachable. Kept
// private to this module so nothing outside the data layer can touch it
// directly — controllers only ever call the functions below. Mirrors the
// pattern in userRepository.js / bookingRepository.js.
const memoryLocks = new Map() // key: `${showtimeId}::${seatId}` -> lock record

function memoryKey(showtimeId, seatId) {
  return `${showtimeId}::${seatId}`
}

// A lock is "active" (i.e. it actually blocks the seat) if it's a permanent
// booking, or a hold that hasn't expired yet. Expired holds are treated as
// if they don't exist, freeing the seat back up automatically.
function isActive(lock) {
  if (!lock) return false
  if (lock.status === 'booked') return true
  return Boolean(lock.expiresAt) && new Date(lock.expiresAt).getTime() > Date.now()
}

export async function getActiveLocksForShowtime(showtimeId) {
  if (isMongoConnected()) {
    const docs = await SeatLock.find({ showtimeId })
    return docs.filter(isActive)
  }
  return [...memoryLocks.values()].filter((lock) => lock.showtimeId === showtimeId && isActive(lock))
}

export async function getActiveLocksForHolder(holderId) {
  if (isMongoConnected()) {
    const docs = await SeatLock.find({ holderId })
    return docs.filter(isActive)
  }
  return [...memoryLocks.values()].filter((lock) => lock.holderId === holderId && isActive(lock))
}

// Places a temporary hold on every requested seat for `holderId`. Fails the
// whole batch (naming the conflicting seats) if any seat is already booked,
// or actively held by someone else — calling it again for seats you already
// hold simply extends your expiry (handy as a "still here" heartbeat).
export async function holdSeats({ showtimeId, seatIds, holderId, ttlMs }) {
  const expiresAt = new Date(Date.now() + ttlMs)
  const conflicts = []

  for (const seatId of seatIds) {
    if (isMongoConnected()) {
      const existing = await SeatLock.findOne({ showtimeId, seatId })
      if (isActive(existing) && existing.holderId !== holderId) {
        conflicts.push(seatId)
        continue
      }
      if (existing) {
        existing.holderId = holderId
        existing.status = 'held'
        existing.expiresAt = expiresAt
        await existing.save()
      } else {
        await SeatLock.create({ showtimeId, seatId, holderId, status: 'held', expiresAt })
      }
    } else {
      const existing = memoryLocks.get(memoryKey(showtimeId, seatId))
      if (isActive(existing) && existing.holderId !== holderId) {
        conflicts.push(seatId)
        continue
      }
      memoryLocks.set(memoryKey(showtimeId, seatId), { showtimeId, seatId, holderId, status: 'held', expiresAt })
    }
  }

  return { ok: conflicts.length === 0, conflicts }
}

// Releases holds owned by `holderId` (e.g. the user deselected a seat, or
// left the page). Never touches seats that are already booked, or held by
// someone else.
export async function releaseSeats({ showtimeId, seatIds, holderId }) {
  if (isMongoConnected()) {
    await SeatLock.deleteMany({ showtimeId, seatId: { $in: seatIds }, holderId, status: 'held' })
    return
  }
  for (const seatId of seatIds) {
    const key = memoryKey(showtimeId, seatId)
    const existing = memoryLocks.get(key)
    if (existing && existing.status === 'held' && existing.holderId === holderId) {
      memoryLocks.delete(key)
    }
  }
}

// Turns a hold (or a free seat) into a permanent booking. This is the check
// that actually prevents double-booking: it's called right before a
// booking record is created, so even if the UI let two people select the
// same seat, only one of them can win here. Rejects (naming conflicts) if
// another user already booked, or is actively holding, any of the seats —
// nothing is partially committed in that case.
export async function confirmSeats({ showtimeId, seatIds, holderId }) {
  const conflicts = []

  for (const seatId of seatIds) {
    if (isMongoConnected()) {
      const existing = await SeatLock.findOne({ showtimeId, seatId })
      if (isActive(existing) && existing.holderId !== holderId) conflicts.push(seatId)
    } else {
      const existing = memoryLocks.get(memoryKey(showtimeId, seatId))
      if (isActive(existing) && existing.holderId !== holderId) conflicts.push(seatId)
    }
  }

  if (conflicts.length) return { ok: false, conflicts }

  for (const seatId of seatIds) {
    if (isMongoConnected()) {
      await SeatLock.findOneAndUpdate(
        { showtimeId, seatId },
        { showtimeId, seatId, holderId, status: 'booked', expiresAt: null },
        { upsert: true },
      )
    } else {
      memoryLocks.set(memoryKey(showtimeId, seatId), { showtimeId, seatId, holderId, status: 'booked', expiresAt: null })
    }
  }

  return { ok: true, conflicts: [] }
}

// Frees up seats after a booking is cancelled, so they become available to
// other users again.
export async function releaseBookedSeats({ showtimeId, seatIds }) {
  if (isMongoConnected()) {
    await SeatLock.deleteMany({ showtimeId, seatId: { $in: seatIds }, status: 'booked' })
    return
  }
  for (const seatId of seatIds) {
    const key = memoryKey(showtimeId, seatId)
    const existing = memoryLocks.get(key)
    if (existing && existing.status === 'booked') {
      memoryLocks.delete(key)
    }
  }
}
