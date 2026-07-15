import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, LogOut, Monitor, MoonStar, Palette, Save, SunMedium } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

const themeOptions = [
  { value: 'dark', label: 'Midnight', icon: MoonStar, description: 'The current cinema-first look.' },
  { value: 'light', label: 'Daylight', icon: SunMedium, description: 'A brighter view with the same layout.' },
  { value: 'system', label: 'System', icon: Monitor, description: 'Follow your device theme.' },
]

export default function Settings() {
  const navigate = useNavigate()
  const { user, updateProfile, logout } = useAuth()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const res = await updateProfile({ name, email })
    if (!res.ok) {
      setError(res.error || 'Could not update profile.')
      setSaving(false)
      return
    }

    setMessage('Profile updated successfully.')
    setSaving(false)
  }

  function handleSignOut() {
    logout()
    navigate('/')
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="chip w-fit border-marquee-gold/30 text-marquee-gold">
            <Palette size={13} /> Settings
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-wide text-paper">Personalize your account</h1>
          <p className="mt-2 text-sm text-paper/60">
            Adjust theme preferences, update profile details, or sign out when you&apos;re done.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="rounded-lg border border-ink-line px-4 py-2.5 text-sm font-semibold text-paper/85 transition hover:border-marquee-gold/40 hover:text-marquee-gold"
        >
          Back to dashboard
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-ink-line bg-ink-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-marquee-gold" />
            <h2 className="font-display text-2xl tracking-wide text-paper">Theme</h2>
          </div>
          <p className="mt-2 text-sm text-paper/55">Choose how TixSpot looks across the app.</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {themeOptions.map((option) => {
              const Icon = option.icon
              const active = theme === option.value
              return (
                <button
                  key={option.value}
                  onClick={() => setTheme(option.value)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-marquee-gold bg-marquee-gold/10 shadow-glow'
                      : 'border-ink-line bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? 'bg-marquee-gold text-ink' : 'bg-white/5 text-paper/70'}`}>
                      <Icon size={18} />
                    </span>
                    {active && <Check size={16} className="text-marquee-gold" />}
                  </div>
                  <p className="mt-4 font-semibold text-paper">{option.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-paper/50">{option.description}</p>
                </button>
              )
            })}
          </div>

          <p className="mt-4 text-xs text-paper/45">
            Active theme: {resolvedTheme}
          </p>
        </section>

        <section className="rounded-3xl border border-ink-line bg-ink-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <UserBadge />
            <h2 className="font-display text-2xl tracking-wide text-paper">Edit profile</h2>
          </div>
          <p className="mt-2 text-sm text-paper/55">Update the name and email tied to your TixSpot account.</p>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-paper/40">Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-ink-line bg-white/5 px-4 py-3 text-sm text-paper placeholder:text-paper/30 focus:border-marquee-gold/50 focus:outline-none"
                placeholder="Your name"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-paper/40">Email</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-ink-line bg-white/5 px-4 py-3 text-sm text-paper placeholder:text-paper/30 focus:border-marquee-gold/50 focus:outline-none"
                placeholder="you@example.com"
              />
            </label>

            {message && <p className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</p>}
            {error && <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-marquee-gold px-4 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={14} /> {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink-line px-4 py-2.5 text-sm font-semibold text-paper/85 transition hover:border-neon-crimson/40 hover:text-neon-crimson"
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

function UserBadge() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-marquee-gold/10 text-marquee-gold">
      <Save size={16} />
    </span>
  )
}