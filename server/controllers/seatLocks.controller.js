import { getActiveLocksForHolder, getActiveLocksForShowtime, holdSeats, releaseSeats } from '../models/seatLockRepository.js'

// How long a held seat stays reserved before it's released automatically —
// e.g. if someone selects seats and then closes the tab without confirming.
export const HOLD_TTL_MS = 5 * 60 * 1000
const MAX_SEATS = 8

function validateSeatIds(seatIds) {
  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    return 'At least one seat id is required.'
  }
  if (seatIds.length > MAX_SEATS) {
    return `A maximum of ${MAX_SEATS} seats can be held at once.`
  }
  if (!seatIds.every((id) => typeof id === 'string' && id.length > 0)) {
    return 'Seat ids must be non-empty strings.'
  }
  return null
}

function getMovieIdFromShowtimeId(showtimeId) {
  const [movieIdPart] = String(showtimeId || '').split('-')
  const movieId = Number(movieIdPart)
  return Number.isFinite(movieId) && movieId > 0 ? movieId : null
}

function groupHeldSeats(locks) {
  const grouped = new Map()

  for (const lock of locks) {
    const movieId = getMovieIdFromShowtimeId(lock.showtimeId)
    const key = lock.showtimeId
    const entry = grouped.get(key) || {
      showtimeId: lock.showtimeId,
      movieId,
      seatIds: [],
      expiresAt: lock.expiresAt || null,
      status: 'held',
    }

    entry.seatIds.push(lock.seatId)
    if (!entry.expiresAt || (lock.expiresAt && new Date(lock.expiresAt).getTime() > new Date(entry.expiresAt).getTime())) {
      entry.expiresAt = lock.expiresAt || entry.expiresAt
    }
    grouped.set(key, entry)
  }

  return [...grouped.values()].map((entry) => ({
    ...entry,
    seatIds: [...new Set(entry.seatIds)],
  }))
}

// Returns the current lock/booking status for every seat that has one, so
// the frontend can overlay "held by someone else" / "already booked" on top
// of its own seat map.
export async function getSeatLocks(req, res) {
  try {
    const { showtimeId } = req.params
    const locks = await getActiveLocksForShowtime(showtimeId)
    const holderId = String(req.user._id)

    return res.json({
      ok: true,
      seats: locks.map((lock) => ({
        seatId: lock.seatId,
        status: lock.status,
        mine: lock.holderId === holderId,
      })),
      holdTtlMs: HOLD_TTL_MS,
    })
  } catch {
    return res.status(500).json({ ok: false, error: 'Unable to load seat availability.' })
  }
}

export async function getMySeatHolds(req, res) {
  try {
    const holderId = String(req.user._id)
    const locks = await getActiveLocksForHolder(holderId)
    return res.json({
      ok: true,
      holds: groupHeldSeats(locks),
      holdTtlMs: HOLD_TTL_MS,
    })
  } catch {
    return res.status(500).json({ ok: false, error: 'Unable to load your active seat holds.' })
  }
}

export async function holdSeatsHandler(req, res) {
  try {
    const { showtimeId } = req.params
    const { seatIds } = req.body || {}
    const validationError = validateSeatIds(seatIds)
    if (validationError) {
      return res.status(400).json({ ok: false, error: validationError })
    }

    const holderId = String(req.user._id)
    const result = await holdSeats({ showtimeId, seatIds, holderId, ttlMs: HOLD_TTL_MS })

    if (!result.ok) {
      return res.status(409).json({
        ok: false,
        error: 'Some of the selected seats were just taken by someone else.',
        conflicts: result.conflicts,
      })
    }

    return res.json({ ok: true, expiresAt: new Date(Date.now() + HOLD_TTL_MS).toISOString() })
  } catch {
    return res.status(500).json({ ok: false, error: 'Unable to hold the selected seats.' })
  }
}

export async function releaseSeatsHandler(req, res) {
  try {
    const { showtimeId } = req.params
    const { seatIds } = req.body || {}
    if (!Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({ ok: false, error: 'At least one seat id is required.' })
    }

    const holderId = String(req.user._id)
    await releaseSeats({ showtimeId, seatIds, holderId })

    return res.json({ ok: true })
  } catch {
    return res.status(500).json({ ok: false, error: 'Unable to release the selected seats.' })
  }
}
