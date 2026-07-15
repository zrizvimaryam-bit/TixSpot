import { findUserByEmail, createUserRecord } from '../models/userRepository.js'
import { hashPassword } from '../utils/hash.js'

function toPublicUser(user) {
  return { id: user._id, name: user.name, email: user.email }
}

export async function signup(req, res) {
  try {
    const { name, email, password } = req.body || {}
    if (!name || !email || !password) {
      return res.status(400).json({ ok: false, error: 'Name, email, and password are required.' })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const existingUser = await findUserByEmail(normalizedEmail)
    if (existingUser) {
      return res.status(409).json({ ok: false, error: 'An account with this email already exists.' })
    }

    const user = await createUserRecord({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(String(password)),
    })

    return res.status(201).json({ ok: true, user: toPublicUser(user) })
  } catch {
    return res.status(500).json({ ok: false, error: 'Unable to create account.' })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required.' })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const user = await findUserByEmail(normalizedEmail)
    if (!user || user.passwordHash !== hashPassword(String(password))) {
      return res.status(401).json({ ok: false, error: 'Incorrect email or password.' })
    }

    return res.json({ ok: true, user: toPublicUser(user) })
  } catch {
    return res.status(500).json({ ok: false, error: 'Unable to sign in.' })
  }
}

// req.user is populated by middleware/requireUser.js before this runs.
export function me(req, res) {
  return res.json({ ok: true, user: toPublicUser(req.user) })
}

export async function updateMe(req, res) {
  try {
    const currentEmail = String(req.user.email || '').trim().toLowerCase()
    const currentName = String(req.user.name || '').trim()
    const nextName = req.body?.name != null ? String(req.body.name).trim() : currentName
    const nextEmail = req.body?.email != null ? String(req.body.email).trim().toLowerCase() : currentEmail

    if (!nextName) {
      return res.status(400).json({ ok: false, error: 'Name is required.' })
    }
    if (!nextEmail) {
      return res.status(400).json({ ok: false, error: 'Email is required.' })
    }

    if (nextEmail !== currentEmail) {
      const existingUser = await findUserByEmail(nextEmail)
      if (existingUser && String(existingUser._id) !== String(req.user._id)) {
        return res.status(409).json({ ok: false, error: 'An account with this email already exists.' })
      }
    }

    req.user.name = nextName
    req.user.email = nextEmail

    if (typeof req.user.save === 'function') {
      await req.user.save()
    }

    return res.json({ ok: true, user: toPublicUser(req.user) })
  } catch {
    return res.status(500).json({ ok: false, error: 'Unable to update profile.' })
  }
}
