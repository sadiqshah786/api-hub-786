import {
  collection, addDoc, updateDoc, deleteDoc, doc, query, where,
  orderBy, onSnapshot, serverTimestamp, getDocs,
} from 'firebase/firestore'
import { db, isConfigured } from './firebase'

export const COLLECTION = 'submissions'
export const STATUS = { PENDING: 'pending', APPROVED: 'approved', REJECTED: 'rejected' }

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}

/** Firestore doc -> the same shape the static dataset uses, so both can be merged. */
export function toApi(id, d) {
  return {
    id: `c-${id}`,
    docId: id,
    name: d.name,
    category: d.category,
    sub: d.sub || '',
    desc: d.desc || '',
    url: d.url,
    domain: d.domain || hostOf(d.url),
    auth: d.auth || 'unknown',
    authRaw: d.authRaw || d.auth || 'Unknown',
    https: d.https !== false,
    cors: d.cors || 'unknown',
    source: 'community',
    community: true,
    submittedBy: d.submittedBy || null,
    approvedAt: d.reviewedAt || null,
  }
}

export async function submitApi(values) {
  if (!isConfigured) throw new Error('Firebase is not configured.')
  const payload = {
    name: values.name.trim(),
    category: values.category.trim(),
    sub: values.sub.trim(),
    desc: values.desc.trim(),
    url: values.url.trim(),
    domain: hostOf(values.url.trim()),
    auth: values.auth,
    authRaw: { none: 'None', apiKey: 'apiKey', oauth: 'OAuth', unknown: 'Unknown' }[values.auth],
    https: values.https,
    cors: values.cors,
    docsNotes: values.docsNotes.trim(),
    submittedBy: {
      name: values.submitterName.trim(),
      email: values.submitterEmail.trim(),
    },
    status: STATUS.PENDING,
    createdAt: serverTimestamp(),
  }
  const ref = await addDoc(collection(db, COLLECTION), payload)
  return ref.id
}

/** Live stream of approved APIs for the public directory. */
export function watchApproved(cb, onError) {
  if (!isConfigured) { cb([]); return () => {} }
  const q = query(collection(db, COLLECTION), where('status', '==', STATUS.APPROVED))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => toApi(d.id, d.data()))),
    (err) => { console.warn('[apihub] approved feed unavailable:', err.message); onError?.(err); cb([]) }
  )
}

/** Live stream of the admin queue (all statuses, newest first). */
export function watchSubmissions(cb, onError) {
  if (!isConfigured) { cb([]); return () => {} }
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => ({ docId: d.id, ...d.data() }))),
    (err) => { console.warn('[apihub] queue unavailable:', err.message); onError?.(err) }
  )
}

/** Approve, optionally saving the admin's edits (category fixes, cleaned copy). */
export function approveSubmission(docId, edits, reviewer) {
  return updateDoc(doc(db, COLLECTION, docId), {
    ...edits,
    domain: edits?.url ? hostOf(edits.url) : undefined,
    status: STATUS.APPROVED,
    reviewedAt: serverTimestamp(),
    reviewedBy: reviewer,
    rejectionReason: '',
  })
}

export function rejectSubmission(docId, reason, reviewer) {
  return updateDoc(doc(db, COLLECTION, docId), {
    status: STATUS.REJECTED,
    rejectionReason: reason || '',
    reviewedAt: serverTimestamp(),
    reviewedBy: reviewer,
  })
}

export function reopenSubmission(docId) {
  return updateDoc(doc(db, COLLECTION, docId), {
    status: STATUS.PENDING,
    rejectionReason: '',
    reviewedAt: null,
  })
}

export function deleteSubmission(docId) {
  return deleteDoc(doc(db, COLLECTION, docId))
}

/** One-off read, used to warn about duplicate URLs before submitting. */
export async function findByUrl(url) {
  if (!isConfigured) return []
  const snap = await getDocs(query(collection(db, COLLECTION), where('url', '==', url.trim())))
  return snap.docs.map((d) => ({ docId: d.id, ...d.data() }))
}
