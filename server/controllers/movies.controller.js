import { FALLBACK_MOVIES } from '../data/fallbackMovies.js'

const BASE_URL = 'https://api.themoviedb.org/3'
const OMDB_BASE_URL = 'https://www.omdbapi.com/'
const IMG_BASE = 'https://image.tmdb.org/t/p/w500'
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original'

const GENRE_MAP = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance',
  878: 'Sci-Fi', 10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western',
}

// Same seeded "base ticket price" logic the frontend used to do on its own,
// kept here so a given movie id always prices the same regardless of which
// layer (live TMDB vs fallback) ends up serving it.
function priceFromId(id) {
  return 160 + (id % 12) * 15
}

function mapListItem(m) {
  return {
    id: m.id,
    title: m.title || m.name,
    genres: (m.genre_ids || []).slice(0, 2).map((g) => GENRE_MAP[g] || 'Feature'),
    rating: m.vote_average ? Number(m.vote_average.toFixed(1)) : 0,
    duration: null,
    poster: m.poster_path ? `${IMG_BASE}${m.poster_path}` : null,
    backdrop: m.backdrop_path ? `${BACKDROP_BASE}${m.backdrop_path}` : null,
    overview: m.overview,
    price: priceFromId(m.id),
  }
}

const CAST_IMG_BASE = 'https://image.tmdb.org/t/p/w185'

function mapCast(credits) {
  return (credits?.cast || [])
    .slice(0, 10)
    .map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character || null,
      photo: c.profile_path ? `${CAST_IMG_BASE}${c.profile_path}` : null,
    }))
}

function pickTrailerKey(videos) {
  const list = (videos?.results || []).filter((v) => v.site === 'YouTube')
  const official = list.find((v) => v.type === 'Trailer' && v.official)
  const anyTrailer = list.find((v) => v.type === 'Trailer')
  const teaser = list.find((v) => v.type === 'Teaser')
  return (official || anyTrailer || teaser || list[0])?.key || null
}

function mapRecommendations(recommendations, excludeId) {
  return (recommendations?.results || [])
    .filter((m) => m.id !== excludeId)
    .slice(0, 12)
    .map(mapListItem)
}

function capitalizeType(type) {
  if (!type) return 'Feature'
  return String(type)
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function mapOmdbItem(item) {
  return {
    id: item.imdbID,
    imdbId: item.imdbID,
    title: item.Title,
    year: item.Year,
    type: item.Type,
    genres: [capitalizeType(item.Type)],
    rating: 0,
    duration: null,
    poster: item.Poster && item.Poster !== 'N/A' ? item.Poster : null,
    backdrop: null,
    overview: `${capitalizeType(item.Type)} released in ${item.Year}`,
    externalUrl: `https://www.imdb.com/title/${item.imdbID}/`,
    price: 0,
  }
}

async function omdbFetch(params = {}) {
  const key = process.env.OMDB_API_KEY
  if (!key) throw new Error('Missing OMDB_API_KEY on the server')

  const search = new URLSearchParams({ apikey: key, ...params })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7000)

  try {
    const res = await fetch(`${OMDB_BASE_URL}?${search.toString()}`, { signal: controller.signal })
    if (!res.ok) throw new Error(`OMDb request failed: ${res.status}`)
    const data = await res.json()
    if (data.Response === 'False') throw new Error(data.Error || 'OMDb returned no results')
    return data
  } finally {
    clearTimeout(timeout)
  }
}

async function tmdbFetch(path, params = {}) {
  const key = process.env.TMDB_API_KEY
  if (!key) throw new Error('Missing TMDB_API_KEY on the server')
  const search = new URLSearchParams({ api_key: key, language: 'en-US', ...params })

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7000)
  try {
    const res = await fetch(`${BASE_URL}${path}?${search.toString()}`, { signal: controller.signal })
    if (!res.ok) throw new Error(`TMDB request failed: ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timeout)
  }
}

export async function nowShowing(_req, res) {
  try {
    const data = await tmdbFetch('/movie/now_playing', { region: 'IN', page: 1 })
    const movies = (data.results || []).map(mapListItem)
    if (!movies.length) throw new Error('Empty TMDB response')
    return res.json({ ok: true, movies, source: 'tmdb' })
  } catch (error) {
    return res.json({ ok: true, movies: FALLBACK_MOVIES, source: 'fallback', error: error.message })
  }
}

export async function trending(_req, res) {
  try {
    const data = await tmdbFetch('/trending/movie/week')
    const movies = (data.results || []).map(mapListItem)
    if (!movies.length) throw new Error('Empty TMDB response')
    return res.json({ ok: true, movies, source: 'tmdb' })
  } catch (error) {
    return res.json({
      ok: true,
      movies: [...FALLBACK_MOVIES].reverse(),
      source: 'fallback',
      error: error.message,
    })
  }
}

export async function movieById(req, res) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return res.json({ ok: true, movie: null, source: 'invalid', error: 'Invalid movie id' })
  }

  try {
    const m = await tmdbFetch(`/movie/${id}`, { append_to_response: 'credits,videos,recommendations' })
    const movie = {
      id: m.id,
      title: m.title,
      genres: (m.genres || []).slice(0, 3).map((g) => g.name),
      rating: m.vote_average ? Number(m.vote_average.toFixed(1)) : 0,
      duration: m.runtime ? `${Math.floor(m.runtime / 60)}h ${m.runtime % 60}m` : null,
      poster: m.poster_path ? `${IMG_BASE}${m.poster_path}` : null,
      backdrop: m.backdrop_path ? `${BACKDROP_BASE}${m.backdrop_path}` : null,
      overview: m.overview,
      price: priceFromId(m.id),
      cast: mapCast(m.credits),
      trailerKey: pickTrailerKey(m.videos),
      recommendations: mapRecommendations(m.recommendations, m.id),
    }
    return res.json({ ok: true, movie, source: 'tmdb' })
  } catch (error) {
    const fallback = FALLBACK_MOVIES.find((m) => m.id === id)
    const movie = fallback
      ? {
          ...fallback,
          trailerKey: fallback.trailerKey || null,
          recommendations: FALLBACK_MOVIES.filter((m) => m.id !== id).slice(0, 6),
        }
      : null
    return res.json({ ok: true, movie, source: 'fallback', error: error.message })
  }
}

export async function searchMovies(req, res) {
  const q = (req.query.q || '').toString().trim()
  if (!q) return res.json({ ok: true, movies: [], source: 'none' })

  if (process.env.OMDB_API_KEY) {
    try {
      const data = await omdbFetch({ s: q, type: 'movie' })
      const movies = (data.Search || []).map(mapOmdbItem)
      if (movies.length) {
        return res.json({ ok: true, movies, source: 'omdb' })
      }
    } catch (error) {
      // Fall through to the existing TMDB/demo path if OMDb is unavailable.
    }
  }

  try {
    const data = await tmdbFetch('/search/movie', { query: q, page: 1 })
    const movies = (data.results || []).map(mapListItem)
    return res.json({ ok: true, movies, source: 'tmdb' })
  } catch (error) {
    const needle = q.toLowerCase()
    const movies = FALLBACK_MOVIES.filter((m) => m.title.toLowerCase().includes(needle))
    return res.json({ ok: true, movies, source: 'fallback', error: error.message })
  }
}
