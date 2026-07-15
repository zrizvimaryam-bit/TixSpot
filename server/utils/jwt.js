import jwt from 'jsonwebtoken'

const TOKEN_TTL = '7d'

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    // Fail loudly rather than silently signing tokens with a guessable
    // default — an unset secret in production is a critical misconfiguration.
    throw new Error(
      'JWT_SECRET is not set. Add JWT_SECRET=<a long random string> to server/.env.'
    )
  }
  return secret
}

// Payload is intentionally minimal — just enough to look the user back up.
// Never put the password hash or anything sensitive in here: JWT payloads
// are base64-encoded, not encrypted, and readable by anyone holding the token.
export function signAuthToken(user) {
  return jwt.sign({ sub: String(user._id), email: user.email }, getSecret(), {
    expiresIn: TOKEN_TTL,
  })
}

// Returns the decoded payload, or null if the token is missing, expired, or
// has been tampered with. Callers should treat null the same as "no token".
export function verifyAuthToken(token) {
  if (!token) return null
  try {
    return jwt.verify(token, getSecret())
  } catch {
    return null
  }
}
