import { useAuth } from '../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL as string

export function useGql() {
  const { token } = useAuth()

  async function gql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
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

  return { gql }
}
