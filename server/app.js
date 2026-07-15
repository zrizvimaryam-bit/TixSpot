import express from 'express'
import cors from 'cors'
import healthRoutes from './routes/health.routes.js'
import authRoutes from './routes/auth.routes.js'
import meRoutes from './routes/me.routes.js'
import wishlistRoutes from './routes/wishlist.routes.js'
import moviesRoutes from './routes/movies.routes.js'
import bookingsRoutes from './routes/bookings.routes.js'
import seatLocksRoutes from './routes/seatLocks.routes.js'

export function createApp() {
  const app = express()
  app.use(cors())
  app.use(express.json())

  app.use('/api/health', healthRoutes)
  app.use('/api/auth', authRoutes)
  app.use('/api/me', meRoutes)
  app.use('/api/wishlist', wishlistRoutes)
  app.use('/api/movies', moviesRoutes)
  app.use('/api/bookings', bookingsRoutes)
  app.use('/api/seat-locks', seatLocksRoutes)

  return app
}
