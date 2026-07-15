import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { WishlistProvider } from './context/WishlistContext.jsx'
import { CityProvider } from './context/CityContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import './index.css'

if (typeof window !== 'undefined') {
  const storedTheme = localStorage.getItem('tixspot_theme') || 'dark'
  const resolvedTheme =
    storedTheme === 'system'
      ? window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
      : storedTheme
  document.documentElement.dataset.theme = resolvedTheme
  document.documentElement.style.colorScheme = resolvedTheme
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <CityProvider>
          <ThemeProvider>
            <AuthProvider>
              <WishlistProvider>
                <App />
              </WishlistProvider>
            </AuthProvider>
          </ThemeProvider>
        </CityProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
)
