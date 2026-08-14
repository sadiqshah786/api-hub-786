import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider, isConfigured, isAdmin } from './firebase'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(isConfigured)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isConfigured) return
    return onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false) })
  }, [])

  const login = async () => {
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (e) {
      if (e.code !== 'auth/popup-closed-by-user') setError(e.message)
    }
  }

  const logout = () => signOut(auth)

  return { user, loading, error, login, logout, admin: isAdmin(user) }
}
