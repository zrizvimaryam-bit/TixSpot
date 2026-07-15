import { createContext, useContext, useEffect, useState } from 'react'
import { CITIES } from '../data/theaters'
import { logger } from '../utils/logger'

const CityContext = createContext(null)
const KEY = 'tixspot_city'

export function CityProvider({ children }) {
  const [city, setCity] = useState(CITIES[0])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY)
      if (saved && CITIES.includes(saved)) setCity(saved)
    } catch {
      // ignore — default city is already set
    }
  }, [])

  function updateCity(next) {
    if (!CITIES.includes(next)) return
    setCity(next)
    try {
      localStorage.setItem(KEY, next)
    } catch (err) {
      logger.warn('[TixSpot] Could not persist city selection:', err.message)
    }
  }

  return (
    <CityContext.Provider value={{ city, setCity: updateCity, cities: CITIES }}>
      {children}
    </CityContext.Provider>
  )
}

export function useCity() {
  const ctx = useContext(CityContext)
  if (!ctx) throw new Error('useCity must be used within CityProvider')
  return ctx
}
