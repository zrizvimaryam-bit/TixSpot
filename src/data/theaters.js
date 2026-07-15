// Static city -> theater -> auditorium data.
// No public API exposes real showtimes/seat maps, so this models a realistic
// multiplex network across Indian cities for the booking flow.

export const CITIES = [
  'Lucknow',
  'Delhi NCR',
  'Mumbai',
  'Bengaluru',
  'Hyderabad',
  'Pune',
]

const chains = ['PVR INOX', 'Cineplex Grand', 'Miraj Cinemas', 'Cinepolis Nova']

const FORMATS = ['2D', '3D', 'IMAX']

const SEAT_CATEGORIES = [
  { key: 'recliner', label: 'Recliner', rows: ['A', 'B'], multiplier: 2.4 },
  { key: 'premium', label: 'Premium', rows: ['C', 'D', 'E'], multiplier: 1.5 },
  { key: 'classic', label: 'Classic', rows: ['F', 'G', 'H', 'I'], multiplier: 1 },
]

const SEATS_PER_ROW = 12

// Deterministic pseudo-random so the layout is stable across renders/reloads
function seededRandom(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function buildSeatMap(seed, basePrice) {
  const rand = seededRandom(seed)
  const rows = SEAT_CATEGORIES.flatMap((cat) => cat.rows)
  return rows.map((row) => {
    const category = SEAT_CATEGORIES.find((c) => c.rows.includes(row))
    return {
      row,
      category: category.key,
      label: category.label,
      price: Math.round((basePrice * category.multiplier) / 10) * 10,
      seats: Array.from({ length: SEATS_PER_ROW }, (_, i) => {
        const num = i + 1
        const taken = rand() < 0.22
        // leave a walkway gap after seat 6
        const gap = num === 6
        return { id: `${row}${num}`, number: num, taken, gap }
      }),
    }
  })
}

function buildShowtimes(movieId, cityIndex, theaterIndex, basePrice) {
  const times = ['10:15 AM', '1:30 PM', '4:45 PM', '7:50 PM', '10:30 PM']
  return times.map((time, i) => {
    const seed = movieId * 977 + cityIndex * 131 + theaterIndex * 17 + i * 7 + 1
    return {
      id: `${movieId}-${cityIndex}-${theaterIndex}-${i}`,
      time,
      format: FORMATS[(movieId + i) % FORMATS.length],
      basePrice: basePrice + FORMATS.indexOf(FORMATS[(movieId + i) % FORMATS.length]) * 40,
      seed,
    }
  })
}

export function getTheatersForCity(city, movieId, basePrice = 220) {
  const cityIndex = CITIES.indexOf(city)
  const count = 3 + ((cityIndex + movieId) % 2) // 3 or 4 theaters
  return Array.from({ length: count }, (_, theaterIndex) => {
    const name = `${chains[(cityIndex + theaterIndex) % chains.length]} - ${city} ${
      theaterIndex === 0 ? 'Central' : `Sector ${theaterIndex * 3}`
    }`
    return {
      id: `${city}-${theaterIndex}`,
      name,
      distanceKm: (1.2 + theaterIndex * 1.8 + (cityIndex % 3) * 0.4).toFixed(1),
      showtimes: buildShowtimes(movieId, cityIndex, theaterIndex, basePrice),
    }
  })
}

export function getSeatMapForShowtime(seed, basePrice) {
  return buildSeatMap(seed, basePrice)
}

export function getShowtimeContext(showtimeId, movieId, basePrice = 220) {
  const [, cityIdxStr, theaterIdxStr] = showtimeId.split('-')
  const cityIndex = Number(cityIdxStr)
  const theaterIndex = Number(theaterIdxStr)
  const city = CITIES[cityIndex]
  if (!city) return null
  const theaters = getTheatersForCity(city, movieId, basePrice)
  const theater = theaters.find((t) => t.id === `${city}-${theaterIndex}`)
  if (!theater) return null
  const showtime = theater.showtimes.find((s) => s.id === showtimeId)
  if (!showtime) return null
  return { city, theater, showtime }
}

export { SEAT_CATEGORIES }
