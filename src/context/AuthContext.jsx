import { useCallback, useEffect, useState } from 'react'
import {
  getMeApi,
  loginApi,
  logoutApi,
  registerOrganiserApi,
  registerStudentApi,
  updateProfileApi,
} from '../services/authApi'
import { AuthContext } from './contextStore'

const TOKEN_STORAGE_KEY = 'stuwork_auth_token_v1'

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || null
  } catch {
    return null
  }
}

function writeStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => readStoredToken())
  const [isLoading, setIsLoading] = useState(() => Boolean(readStoredToken()))

  const clearSession = useCallback(() => {
    writeStoredToken(null)
    setToken(null)
    setUser(null)
  }, [])

  const applySession = useCallback((nextToken, nextUser) => {
    writeStoredToken(nextToken)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  // Restore and verify session from backend MongoDB via JWT on page load / refresh
  useEffect(() => {
    let mounted = true

    async function verifyStoredSession() {
      const existingToken = readStoredToken()
      if (!existingToken) {
        if (mounted) setIsLoading(false)
        return
      }

      try {
        const res = await getMeApi(existingToken)
        if (mounted && res?.user) {
          setToken(existingToken)
          setUser(res.user)
        } else if (mounted) {
          clearSession()
        }
      } catch {
        if (mounted) {
          clearSession()
        }
      } finally {
        if (mounted) setIsLoading(false)
      }
    }

    verifyStoredSession()

    return () => {
      mounted = false
    }
  }, [clearSession])

  const registerStudent = useCallback(
    async (payload) => {
      const res = await registerStudentApi(payload)
      applySession(res.token, res.user)
      return res
    },
    [applySession]
  )

  const registerOrganiser = useCallback(
    async (payload) => {
      const res = await registerOrganiserApi(payload)
      applySession(res.token, res.user)
      return res
    },
    [applySession]
  )

  const login = useCallback(
    async ({ email, password }) => {
      const res = await loginApi({ email, password })
      applySession(res.token, res.user)
      return res
    },
    [applySession]
  )

  const refreshUser = useCallback(async () => {
    if (!token) return null
    const res = await getMeApi(token)
    if (res?.user) {
      setUser(res.user)
    }
    return res?.user || null
  }, [token])

  const updateAuthProfile = useCallback(
    async (payload) => {
      if (!token) return null
      const res = await updateProfileApi(token, payload)
      if (res?.user) {
        setUser(res.user)
      }
      return res?.user || null
    },
    [token]
  )

  const logout = useCallback(async () => {
    const activeToken = token
    clearSession()
    if (activeToken) {
      await logoutApi(activeToken).catch(() => {})
    }
  }, [token, clearSession])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        registerStudent,
        registerOrganiser,
        refreshUser,
        updateAuthProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
