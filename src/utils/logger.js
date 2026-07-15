// Thin wrapper so we never ship raw console.* calls to production. In dev
// it behaves like console; in a production build it's a no-op, keeping the
// browser console clean for end users while still giving us visibility
// locally when a live request falls back to demo data.
const isDev = import.meta.env.DEV

export const logger = {
  warn: (...args) => {
    if (isDev) console.warn(...args)
  },
  error: (...args) => {
    if (isDev) console.error(...args)
  },
}
