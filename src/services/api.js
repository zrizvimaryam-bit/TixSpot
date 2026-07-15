const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

const BACKEND_UNAVAILABLE_MESSAGE =
  'Unable to reach the TixSpot API. Make sure the backend server is running on port 5000.'

function getAuthHeaders(body) {
  const token = localStorage.getItem('tixspot_token')
  const headers = {}
  if (token) {
    headers.Authorization = `Bearer ${token}`
    headers['x-user-email'] = token
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  return headers
}

async function requestAt(baseUrl, path, options = {}) {
  const { body, method = 'GET' } = options
  const headers = getAuthHeaders(body)

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })

    const contentType = response.headers.get('content-type') || ''
    let data = {}

    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => ({}))
    } else {
      const text = await response.text().catch(() => '')
      data = text ? { message: text } : {}
    }

    if (!response.ok) {
      const message = data.error || data.message
      const proxyOrGatewayError = response.status === 502 || response.status === 503 || response.status === 504
      const emptyErrorPayload = !message || String(message).trim().length === 0

      if (proxyOrGatewayError || (response.status >= 500 && emptyErrorPayload)) {
        throw new Error(BACKEND_UNAVAILABLE_MESSAGE)
      }

      const routeMissing = response.status === 404 || response.status === 405
      throw new Error(message || `Request failed (${response.status})`, {
        cause: routeMissing ? 'route-missing' : undefined,
      })
    }

    return data
  } catch (error) {
    if (error instanceof Error && error.message) {
      throw error
    }
    throw new Error(BACKEND_UNAVAILABLE_MESSAGE)
  }
}

async function request(path, options = {}) {
  return requestAt(API_BASE, path, options)
}

export async function signupUser(payload) {
  return request('/auth/signup', { method: 'POST', body: payload })
}

export async function loginUser(payload) {
  return request('/auth/login', { method: 'POST', body: payload })
}

export async function getCurrentUser() {
  return request('/me')
}

export async function updateCurrentUser(payload) {
  try {
    return await request('/me', { method: 'PATCH', body: payload })
  } catch (error) {
    const routeMissing =
      error instanceof Error &&
      (error.cause === 'route-missing' || /Cannot PATCH \/api\/me/i.test(error.message || ''))

    if (!routeMissing || API_BASE === '/api') {
      throw error
    }

    return requestAt('/api', '/me', { method: 'PATCH', body: payload })
  }
}

export async function getWishlist() {
  return request('/wishlist')
}

export async function addWishlistItem(movie) {
  return request('/wishlist', { method: 'POST', body: { movie } })
}

export async function removeWishlistItem(movieId) {
  return request(`/wishlist/${movieId}`, { method: 'DELETE' })
}

export async function createBooking(payload) {
  return request('/bookings', { method: 'POST', body: payload })
}

export async function getSeatLocks(showtimeId) {
  return request(`/seat-locks/${showtimeId}`)
}

export async function getMySeatHolds() {
  return request('/seat-locks/mine')
}

export async function holdSeats(showtimeId, seatIds) {
  return request(`/seat-locks/${showtimeId}/hold`, { method: 'POST', body: { seatIds } })
}

export async function releaseSeats(showtimeId, seatIds) {
  return request(`/seat-locks/${showtimeId}/release`, { method: 'POST', body: { seatIds } })
}

export async function getBookings() {
  return request('/bookings')
}

export async function getBooking(bookingId) {
  return request(`/bookings/${bookingId}`)
}

export async function cancelBooking(bookingId) {
  return request(`/bookings/${bookingId}/cancel`, { method: 'PATCH' })
}
