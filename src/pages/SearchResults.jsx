import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search as SearchIcon, Clapperboard } from 'lucide-react'
import { searchMovies } from '../services/tmdb.js'
import MovieCard from '../components/MovieCard.jsx'

function OmdbResultCard({ movie }) {
  const [imgFailed, setImgFailed] = useState(false)
  const poster = movie.poster && !imgFailed ? movie.poster : null

  return (
    <article className="ticket group flex flex-col overflow-hidden">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-t-[14px] bg-ink-card">
        {poster ? (
          <img
            src={poster}
            alt={movie.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-ink-card to-black/60 px-3 text-center">
            <Clapperboard size={28} className="text-marquee-gold/40" />
            <span className="line-clamp-3 text-xs font-medium text-paper/50">{movie.title}</span>
          </div>
        )}

        <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-marquee-gold backdrop-blur">
          {movie.type || 'Movie'}
        </span>
      </div>

      <div className="perforation" />

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-1 font-semibold text-paper">{movie.title}</h3>
        <p className="mt-auto line-clamp-1 text-xs text-paper/50">{movie.year || 'Year unavailable'}</p>
      </div>
    </article>
  )
}

export default function SearchResults() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [state, setState] = useState(null)

  useEffect(() => {
    let active = true
    setState(null)
    searchMovies(q).then((res) => active && setState(res))
    return () => {
      active = false
    }
  }, [q])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="flex items-center gap-2 text-xs uppercase tracking-widest2 text-marquee-gold">
        <SearchIcon size={13} /> Search
      </p>
      <h1 className="mt-1 font-display text-3xl tracking-wide">
        Results for “{q}”
      </h1>

      {state?.source === 'fallback' && (
        <p className="mt-3 w-fit rounded-lg border border-marquee-gold/30 bg-marquee-gold/10 px-3 py-2 text-xs text-marquee-gold">
          Live catalogue is unreachable right now, showing our demo movie list instead.
        </p>
      )}

      {state?.source === 'omdb' && (
        <p className="mt-3 w-fit rounded-lg border border-marquee-gold/30 bg-marquee-gold/10 px-3 py-2 text-xs text-marquee-gold">
          Powered by OMDb — showing movies related to your search.
        </p>
      )}

      {!state ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="ticket animate-pulse">
              <div className="aspect-[2/3] w-full rounded-t-[14px] bg-white/5" />
            </div>
          ))}
        </div>
      ) : state.movies.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <p className="font-display text-2xl text-paper/70">No shows match that search</p>
          <p className="mt-2 max-w-sm text-sm text-paper/40">
            Try a different title, or browse everything that&apos;s currently playing.
          </p>
          <Link
            to="/"
            className="mt-5 rounded-lg bg-marquee-gold px-5 py-2.5 text-sm font-semibold text-ink"
          >
            Back to Now Showing
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {state.source === 'omdb'
            ? state.movies.map((m) => <OmdbResultCard key={m.id} movie={m} />)
            : state.movies.map((m) => <MovieCard key={m.id} movie={m} />)}
        </div>
      )}
    </div>
  )
}
