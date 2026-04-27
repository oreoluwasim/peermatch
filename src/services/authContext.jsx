import { createContext, useContext, useState, useEffect } from 'react'
const AuthContext = createContext(null)
const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const stored = localStorage.getItem('user')

    if (!token || !stored) {
      setChecking(false)
      return
    }

    // Validate token against the backend
    fetch(`${BASE}/learner/dashboard`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.ok) {
          setUser(JSON.parse(stored))
        } else {
          // Token is invalid — clear everything
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      })
      .catch(() => {
        // Network error — keep the stored user to avoid logging out offline users
        setUser(JSON.parse(stored))
      })
      .finally(() => setChecking(false))
  }, [])

  const login = (userData, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  // Don't render anything until token check is done
  if (checking) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-sm text-gray-400">Loading...</p>
    </div>
  )

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)