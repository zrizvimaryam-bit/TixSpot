import { Router } from 'express'
import { nowShowing, trending, movieById, searchMovies } from '../controllers/movies.controller.js'

const router = Router()

// Order matters: /search must be registered before the /:id catch-all,
// same reason /now-showing and /trending are their own literal paths.
router.get('/now-showing', nowShowing)
router.get('/trending', trending)
router.get('/search', searchMovies)
router.get('/:id', movieById)

export default router
