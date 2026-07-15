import { FALLBACK_MOVIES } from '../data/fallbackMovies'
import { logger } from '../utils/logger'

// Movie data now comes from our own backend, which proxies TMDB server-side
// — the TMDB key never reaches the browser. This file keeps its original
// name/exports so every page that imports it (Home, MovieDetails,
// SearchResults) didn't need to change at all.
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'
const OMDB_API_KEY = import.meta.env.VITE_OMDB_API_KEY || ''

// This is the LAST line of defense: it only fires if our own backend can't
// be reached at all (server down, network blocked). If the backend is up
// but TMDB itself is down, the backend already returns its own fallback
// catalogue with source: 'fallback' — this bundled list never even gets
// used in that case.
async function backendFetch(path) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7000)
  try {
    const res = await fetch(`${API_BASE}${path}`, { signal: controller.signal })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) throw new Error(data.error || `Request failed: ${res.status}`)
    return data
  } finally {
    clearTimeout(timeout)
  }
}

function mapOmdbSearchItem(item) {
  return {
    id: item.imdbID,
    imdbId: item.imdbID,
    title: item.Title,
    year: item.Year,
    type: item.Type,
    poster: item.Poster && item.Poster !== 'N/A' ? item.Poster : null,
    externalUrl: `https://www.imdb.com/title/${item.imdbID}/`,
    genres: [item.Type ? String(item.Type).charAt(0).toUpperCase() + String(item.Type).slice(1) : 'Feature'],
    rating: 0,
    duration: null,
    overview: `${item.Type || 'Movie'} released in ${item.Year}`,
    price: 0,
  }
}

async function omdbSearch(query) {
  if (!OMDB_API_KEY) throw new Error('Missing VITE_OMDB_API_KEY')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7000)
  try {
    const url = new URL('https://www.omdbapi.com/')
    url.searchParams.set('apikey', OMDB_API_KEY)
    url.searchParams.set('s', query)
    url.searchParams.set('type', 'movie')

    const res = await fetch(url.toString(), { signal: controller.signal })
    if (!res.ok) throw new Error(`OMDb request failed: ${res.status}`)
    const data = await res.json().catch(() => ({}))
    if (data.Response === 'False') return { movies: [], source: 'omdb', error: data.Error || 'OMDb returned no results' }
    return { movies: await enrichOmdbMovies(data.Search || []), source: 'omdb' }
  } finally {
    clearTimeout(timeout)
  }
}

async function omdbFetchById(imdbId) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7000)
  try {
    const url = new URL('https://www.omdbapi.com/')
    url.searchParams.set('apikey', OMDB_API_KEY)
    url.searchParams.set('i', imdbId)
    url.searchParams.set('plot', 'short')
    url.searchParams.set('r', 'json')

    const res = await fetch(url.toString(), { signal: controller.signal })
    if (!res.ok) throw new Error(`OMDb request failed: ${res.status}`)
    const data = await res.json().catch(() => ({}))
    if (data.Response === 'False') throw new Error(data.Error || 'OMDb returned no results')
    return data
  } finally {
    clearTimeout(timeout)
  }
}

async function enrichOmdbMovies(items) {
  const mapped = items.slice(0, 10).map(mapOmdbSearchItem)
  const needsPoster = mapped.filter((movie) => !movie.poster)

  if (needsPoster.length === 0) return mapped

  const posterById = new Map()
  await Promise.all(
    needsPoster.map(async (movie) => {
      try {
        const detail = await omdbFetchById(movie.imdbId)
        if (detail.Poster && detail.Poster !== 'N/A') posterById.set(movie.imdbId, detail.Poster)
      } catch {
        // Keep the search result even if the poster lookup fails.
      }
    }),
  )

  const withPosters = mapped.map((movie) => ({
    ...movie,
    poster: movie.poster || posterById.get(movie.imdbId) || null,
  }))

  // Movies OMDb has no poster art for aren't recommended to the user.
  return withPosters.filter((movie) => movie.poster)
}

export async function fetchNowShowing() {
  try {
    const data = await backendFetch('/movies/now-showing')
    return { movies: data.movies, source: data.source, error: data.error }
  } catch (err) {
    logger.warn('[TixSpot] Backend unreachable, showing demo movies:', err.message)
    return { movies: FALLBACK_MOVIES, source: 'fallback', error: err.message }
  }
}

export async function fetchTrending() {
  try {
    const data = await backendFetch('/movies/trending')
    return { movies: data.movies, source: data.source, error: data.error }
  } catch (err) {
    logger.warn('[TixSpot] Backend unreachable, showing demo movies:', err.message)
    return { movies: [...FALLBACK_MOVIES].reverse(), source: 'fallback', error: err.message }
  }
}

export async function fetchMovieById(id) {
  const numericId = Number(id)
  if (!id || !Number.isInteger(numericId) || numericId <= 0) {
    return { movie: null, source: 'invalid', error: 'Invalid movie id' }
  }
  try {
    const data = await backendFetch(`/movies/${numericId}`)
    return { movie: data.movie, source: data.source, error: data.error }
  } catch (err) {
    logger.warn('[TixSpot] Backend unreachable, showing demo movie:', err.message)
    const fallback = FALLBACK_MOVIES.find((m) => m.id === numericId)
    const movie = fallback
      ? {
          ...fallback,
          trailerKey: fallback.trailerKey || null,
          recommendations: FALLBACK_MOVIES.filter((m) => m.id !== numericId).slice(0, 6),
        }
      : null
    return { movie, source: 'fallback', error: err.message }
  }
}

export async function searchMovies(query) {
  if (!query?.trim()) return { movies: [], source: 'none' }

  if (OMDB_API_KEY) {
    try {
      const omdb = await omdbSearch(query.trim())
      if (omdb.movies.length > 0) return omdb
    } catch (err) {
      logger.warn('[TixSpot] OMDb search unavailable, falling back to backend:', err.message)
    }
  }

  try {
    const data = await backendFetch(`/movies/search?q=${encodeURIComponent(query)}`)
    return { movies: data.movies, source: data.source, error: data.error }
  } catch (err) {
    logger.warn('[TixSpot] Backend unreachable, searching demo movies:', err.message)
    const q = query.toLowerCase()
    const results = FALLBACK_MOVIES.filter((m) => m.title.toLowerCase().includes(q))
    return { movies: results, source: 'fallback', error: err.message }
  }
}
