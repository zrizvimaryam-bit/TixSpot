import { Router } from 'express'
import { requireUser } from '../middleware/requireUser.js'
import { createBooking, getMyBookings, getBooking, cancelBooking } from '../controllers/bookings.controller.js'

const router = Router()

router.use(requireUser())

router.get('/', getMyBookings)
router.post('/', createBooking)
router.get('/:bookingId', getBooking)
router.patch('/:bookingId/cancel', cancelBooking)

export default router
