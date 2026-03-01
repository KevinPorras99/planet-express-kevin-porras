import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/clerk-react'
import { setTokenProvider, syncUser } from '../lib/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const { getToken, isSignedIn } = useAuth()
  const { user: clerkUser } = useUser()
  const [dbUser, setDbUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setTokenProvider(() => getToken())
  }, [getToken])

  useEffect(() => {
    if (!isSignedIn) {
      setDbUser(null)
      setLoading(false)
      return
    }
    if (!clerkUser) return

    const sync = async () => {
      try {
        const res = await syncUser()
        setDbUser(res.data)
      } catch (e) {
        console.error('Failed to sync user:', e)
      } finally {
        setLoading(false)
      }
    }
    sync()
  }, [isSignedIn, clerkUser])

  const isAdmin = dbUser?.role === 'admin'
  const isAgent = dbUser?.role === 'agent'
  const isCustomer = dbUser?.role === 'customer'

  return (
    <AppContext.Provider value={{ dbUser, setDbUser, loading, isAdmin, isAgent, isCustomer }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}
