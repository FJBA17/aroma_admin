import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

const API_URL = import.meta.env.VITE_API_URL as string
const TOKEN_KEY = 'aroma_admin_token'

interface Admin {
  id: string
  email: string
  isActive: boolean
}

interface AuthContextValue {
  admin: Admin | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<string | null>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>(null!)

async function gql<T>(query: string, variables?: Record<string, unknown>, token?: string): Promise<T> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  })
  const json = await res.json()
  if (json.errors) throw new Error(json.errors[0].message)
  return json.data
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Al montar, restaurar sesión desde localStorage
  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY)
    if (!saved) { setLoading(false); return }

    gql<{ me: Admin }>(
      `query { me { id email isActive } }`,
      undefined,
      saved
    )
      .then((data) => {
        setToken(saved)
        setAdmin(data.me)
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string): Promise<string | null> {
    try {
      const data = await gql<{ login: { accessToken: string; admin: Admin } }>(
        `mutation Login($input: LoginInput!) {
           login(loginInput: $input) {
             accessToken
             admin { id email isActive }
           }
         }`,
        { input: { email, password } }
      )
      const { accessToken, admin: a } = data.login
      localStorage.setItem(TOKEN_KEY, accessToken)
      setToken(accessToken)
      setAdmin(a)
      return null
    } catch (e: unknown) {
      return e instanceof Error ? e.message : 'Error al iniciar sesión'
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setAdmin(null)
  }

  return (
    <AuthContext.Provider value={{ admin, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
