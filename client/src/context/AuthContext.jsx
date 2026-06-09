import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(() => localStorage.getItem('dsa_token'))

  // Fetch current user on mount
  useEffect(() => {
    if (token) {
      authApi.getMe()
        .then((res) => setUser(res.data?.user))
        .catch(() => {
          localStorage.removeItem('dsa_token')
          setToken(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [token])

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email, password)
    const { user, token } = res.data
    localStorage.setItem('dsa_token', token)
    setToken(token)
    setUser(user)
    return res.data
  }, [])

  const signup = useCallback(async (username, email, password) => {
    const res = await authApi.signup(username, email, password)
    const { user, token } = res.data
    localStorage.setItem('dsa_token', token)
    setToken(token)
    setUser(user)
    return res.data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('dsa_token')
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser((prev) => ({ ...prev, ...updates }))
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
