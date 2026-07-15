import { saveUser } from '../models/userRepository.js'

export async function getWishlist(req, res) {
  return res.json({ ok: true, wishlist: req.user.wishlist || [] })
}

export async function addWishlistItem(req, res) {
  const { movie } = req.body || {}
  if (!movie?.id) return res.status(400).json({ ok: false, error: 'Movie payload is required.' })

  const { user } = req
  const exists = (user.wishlist || []).some((entry) => entry.id === movie.id)
  if (!exists) {
    user.wishlist = [...(user.wishlist || []), movie]
    await saveUser(user)
  }

  return res.json({ ok: true, wishlist: user.wishlist || [] })
}

export async function removeWishlistItem(req, res) {
  const { user } = req
  user.wishlist = (user.wishlist || []).filter(
    (entry) => String(entry.id) !== String(req.params.movieId),
  )
  await saveUser(user)

  return res.json({ ok: true, wishlist: user.wishlist || [] })
}
