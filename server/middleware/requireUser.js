import { findUserByEmail } from '../models/userRepository.js'

// The frontend sends the "token" (currently just the user's email — see
// src/services/api.js) as either an X-User-Email header or a Bearer token.
// Kept as its own function so it's independently testable.
export function getUserEmailFromRequest(req) {
  const headerEmail = req.get('x-user-email') || req.get('X-User-Email')
  if (headerEmail) return String(headerEmail).trim().toLowerCase()

  const authorization = req.get('authorization') || req.get('Authorization')
  if (authorization?.startsWith('Bearer ')) {
    return String(authorization.slice(7)).trim().toLowerCase()
  }

  return ''
}

// Resolves the requesting user once and attaches it as req.user, so
// controllers (me, wishlist CRUD) don't each repeat the
// "no header → 401 / no such user → 404" boilerplate.
export function requireUser() {
  return async (req, res, next) => {
    const email = getUserEmailFromRequest(req)
    if (!email) return res.status(401).json({ ok: false, error: 'Missing user context' })

    const user = await findUserByEmail(email)
    if (!user) return res.status(404).json({ ok: false, error: 'User not found' })

    req.user = user
    next()
  }
}
