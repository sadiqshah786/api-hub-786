import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getAnalytics, isSupported } from 'firebase/analytics'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

/** False when .env is missing, so the UI can explain instead of throwing. */
export const isConfigured = Boolean(config.apiKey && config.projectId)

const app = isConfigured ? initializeApp(config) : null

/**
 * Analytics is optional and lazy: isSupported() is async and returns false in
 * unsupported contexts (SSR, some in-app browsers, blocked cookies), so the
 * instance is exposed as a promise and every call site tolerates null.
 */
export const analyticsPromise =
  app && import.meta.env.VITE_ENABLE_ANALYTICS !== 'false' && import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
    ? isSupported().then((ok) => (ok ? getAnalytics(app) : null)).catch(() => null)
    : Promise.resolve(null)

export const db = app ? getFirestore(app) : null
export const auth = app ? getAuth(app) : null
export const googleProvider = new GoogleAuthProvider()

export const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)

export const isAdmin = (user) =>
  Boolean(user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()))
