import { Router } from 'express'
import { requireUser } from '../middleware/requireUser.js'
import { getMySeatHolds, getSeatLocks, holdSeatsHandler, releaseSeatsHandler } from '../controllers/seatLocks.controller.js'

const router = Router()

router.use(requireUser())

router.get('/mine', getMySeatHolds)
router.get('/:showtimeId', getSeatLocks)
router.post('/:showtimeId/hold', holdSeatsHandler)
router.post('/:showtimeId/release', releaseSeatsHandler)

export default router
