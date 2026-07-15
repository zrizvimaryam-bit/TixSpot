// Centralized input validation so every form applies the same rules the
// same way. Since this app has no backend, this is the closest thing to a
// server-side validation boundary — it's called before anything is written
// to the "users" store in AuthContext, not just at the form level.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value) {
  const email = (value || '').trim()
  if (!email) return 'Email is required.'
  if (email.length > 254) return 'Email is too long.'
  if (!EMAIL_RE.test(email)) return 'Enter a valid email address.'
  return null
}

export function validatePassword(value) {
  const password = value || ''
  if (!password) return 'Password is required.'
  if (password.length < 6) return 'Password must be at least 6 characters.'
  if (password.length > 128) return 'Password is too long.'
  return null
}

export function validateName(value) {
  const name = (value || '').trim()
  if (!name) return 'Full name is required.'
  if (name.length < 2) return 'Name must be at least 2 characters.'
  if (name.length > 80) return 'Name is too long.'
  return null
}

// Returns { valid: boolean, errors: { field: message } }
export function validateSignupForm({ name, email, password }) {
  const errors = {}
  const nameErr = validateName(name)
  const emailErr = validateEmail(email)
  const passwordErr = validatePassword(password)
  if (nameErr) errors.name = nameErr
  if (emailErr) errors.email = emailErr
  if (passwordErr) errors.password = passwordErr
  return { valid: Object.keys(errors).length === 0, errors }
}

export function validateLoginForm({ email, password }) {
  const errors = {}
  const emailErr = validateEmail(email)
  if (emailErr) errors.email = emailErr
  if (!password) errors.password = 'Password is required.'
  return { valid: Object.keys(errors).length === 0, errors }
}

// Trims and caps length on free-text fields before they're persisted.
export function sanitizeText(value, maxLength = 200) {
  return (value || '').trim().slice(0, maxLength)
}
