import { createContext, useContext, useEffect, useState } from 'react'
import { logger } from '../utils/logger'
import { getWishlist, addWishlistItem, removeWishlistItem } from '../services/api.js'
import { useAuth } from './AuthContext.jsx'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    if (!user) {
      setItems([])
      return
    }

    getWishlist().then((res) => {
      setItems(Array.isArray(res.wishlist) ? res.wishlist : [])
    }).catch((err) => {
      logger.warn('[TixSpot] Could not load wishlist:', err.message)
      setItems([])
    })
  }, [user])

  function isWishlisted(id) {
    return items.some((m) => m.id === id)
  }

  async function toggleWishlist(movie) {
    if (!user) return

    const currentlyListed = items.some((m) => m.id === movie.id)
    try {
      if (currentlyListed) {
        await removeWishlistItem(movie.id)
        setItems((prev) => prev.filter((m) => m.id !== movie.id))
      } else {
        const res = await addWishlistItem(movie)
        setItems(Array.isArray(res.wishlist) ? res.wishlist : [...items, movie])
      }
    } catch (err) {
      logger.warn('[TixSpot] Could not update wishlist:', err.message)
    }
  }

  return (
    <WishlistContext.Provider value={{ items, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
