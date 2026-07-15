import { Router } from 'express'
import { requireUser } from '../middleware/requireUser.js'
import { getWishlist, addWishlistItem, removeWishlistItem } from '../controllers/wishlist.controller.js'

const router = Router()

router.use(requireUser())

router.get('/', getWishlist)
router.post('/', addWishlistItem)
router.delete('/:movieId', removeWishlistItem)

export default router
