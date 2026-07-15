import { createContext, useContext, useEffect, useState } from 'react'
import { validateSignupForm, validateLoginForm, sanitizeText } from '../utils/validation'
import { logger } from '../utils/logger'
import { signupUser, loginUser, getCurrentUser, updateCurrentUser } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('tixspot_token')
    if (!token) {
      setReady(true)
      return
    }

    getCurrentUser().then((res) => {
      setUser(res.user)
    }).catch(() => {
      localStorage.removeItem('tixspot_token')
      setUser(null)
    }).finally(() => setReady(true))
  }, [])

  async function signup(rawForm) {
    const { valid, errors } = validateSignupForm(rawForm)
    if (!valid) {
      return { ok: false, error: Object.values(errors)[0], fieldErrors: errors }
    }

    const name = sanitizeText(rawForm.name, 80)
    const email = sanitizeText(rawForm.email, 254).toLowerCase()
    const password = rawForm.password

    try {
      const res = await signupUser({ name, email, password })
      localStorage.setItem('tixspot_token', res.user?.email || email)
      setUser(res.user)
      return { ok: true }
    } catch (err) {
      logger.error('[TixSpot] Failed to sign up:', err)
      return { ok: false, error: err.message || 'Could not create your account. Please try again.' }
    }
  }

  async function login(rawForm) {
    const { valid, errors } = validateLoginForm(rawForm)
    if (!valid) {
      return { ok: false, error: Object.values(errors)[0], fieldErrors: errors }
    }

    const email = sanitizeText(rawForm.email, 254).toLowerCase()
    const password = rawForm.password

    try {
      const res = await loginUser({ email, password })
      localStorage.setItem('tixspot_token', res.user?.email || email)
      setUser(res.user)
      return { ok: true }
    } catch (err) {
      logger.error('[TixSpot] Failed to sign in:', err)
      return { ok: false, error: err.message || 'Incorrect email or password.' }
    }
  }

  function logout() {
    localStorage.removeItem('tixspot_token')
    setUser(null)
  }

  async function updateProfile(rawForm) {
    const name = sanitizeText(rawForm.name, 80)
    const email = sanitizeText(rawForm.email, 254).toLowerCase()

    if (!name) {
      return { ok: false, error: 'Name is required.' }
    }
    if (!email) {
      return { ok: false, error: 'Email is required.' }
    }

    try {
      const res = await updateCurrentUser({ name, email })
      localStorage.setItem('tixspot_token', res.user?.email || email)
      setUser(res.user)
      return { ok: true }
    } catch (err) {
      logger.error('[TixSpot] Failed to update profile:', err)
      return { ok: false, error: err.message || 'Could not update your profile.' }
    }
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
