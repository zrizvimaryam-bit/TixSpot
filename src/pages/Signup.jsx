import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Film, Lock, Mail, Ticket, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { validateSignupForm } from '../utils/validation.js'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setFieldErrors((fe) => ({ ...fe, [e.target.name]: undefined }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const { valid, errors } = validateSignupForm(form)
    setFieldErrors(errors)
    if (!valid) return

    setLoading(true)
    try {
      const res = await signup(form)
      if (!res.ok) {
        setError(res.error)
        if (res.fieldErrors) setFieldErrors(res.fieldErrors)
        return
      }
      navigate('/', { replace: true })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="ticket p-0">
        <div className="flex items-center justify-between bg-neon-crimson/10 px-6 py-5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-marquee-gold text-ink">
              <Film size={18} strokeWidth={2.5} />
            </span>
            <span className="font-display text-2xl tracking-wide">
              Tix<span className="text-marquee-gold">Spot</span>
            </span>
          </div>
          <Ticket size={20} className="text-neon-crimson/60" />
        </div>

        <div className="perforation" />

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
          <div>
            <h1 className="font-display text-2xl tracking-wide">Create your account</h1>
            <p className="mt-1 text-sm text-paper/50">Save seats, track your wishlist, book faster.</p>
          </div>

          {error && (
            <p className="rounded-lg border border-neon-crimson/30 bg-neon-crimson/10 px-3 py-2 text-sm text-neon-crimson">
              {error}
            </p>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-paper/50">
              Full name
            </span>
            <div className="flex items-center gap-2 rounded-lg border border-ink-line bg-white/5 px-3 py-2.5 focus-within:border-marquee-gold/50">
              <User size={15} className="text-paper/40" />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Aditi Sharma"
                aria-invalid={Boolean(fieldErrors.name)}
                className="w-full bg-transparent text-sm text-paper placeholder:text-paper/30 focus:outline-none"
              />
            </div>
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-neon-crimson">{fieldErrors.name}</p>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-paper/50">
              Email
            </span>
            <div className="flex items-center gap-2 rounded-lg border border-ink-line bg-white/5 px-3 py-2.5 focus-within:border-marquee-gold/50">
              <Mail size={15} className="text-paper/40" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className="w-full bg-transparent text-sm text-paper placeholder:text-paper/30 focus:outline-none"
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-neon-crimson">{fieldErrors.email}</p>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-paper/50">
              Password
            </span>
            <div className="flex items-center gap-2 rounded-lg border border-ink-line bg-white/5 px-3 py-2.5 focus-within:border-marquee-gold/50">
              <Lock size={15} className="text-paper/40" />
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                aria-invalid={Boolean(fieldErrors.password)}
                className="w-full bg-transparent text-sm text-paper placeholder:text-paper/30 focus:outline-none"
              />
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-neon-crimson">{fieldErrors.password}</p>
            )}
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-marquee-gold py-2.5 text-sm font-semibold text-ink transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <p className="text-center text-sm text-paper/50">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-marquee-gold">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
