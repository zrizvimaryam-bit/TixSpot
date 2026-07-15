import { Router } from 'express'
import { requireUser } from '../middleware/requireUser.js'
import { me, updateMe } from '../controllers/auth.controller.js'

const router = Router()

router.get('/', requireUser(), me)
router.patch('/', requireUser(), updateMe)

export default router
