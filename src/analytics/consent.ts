import { analyticsConsent } from 'virtual:analytics-consent'
import { isConsentVersion } from '../lib/requestConsent'
import { createAnalytics } from './analytics'

const key = 'cleaning-service-demo.analytics.consent'
const consentVersion = analyticsConsent?.publicPath === '/analytics-consent' ? analyticsConsent.version : undefined
type Decision = 'granted' | 'denied'
type State = Decision | 'pending' | 'error'
let state: State = typeof window === 'undefined' ? 'pending' : read()
let blocked = false
let channel: BroadcastChannel | undefined
const listeners = new Set<() => void>()

function read(): State {
  if (!isConsentVersion(consentVersion)) return 'error'
  let raw
  try { raw = localStorage.getItem(key) } catch { return 'error' }
  if (!raw) return 'pending'
  try {
    const data = JSON.parse(raw)
    if (!data || Object.keys(data).length !== 3 || !isConsentVersion(data.consentVersion) ||
        typeof data.decidedAt !== 'string' || new Date(data.decidedAt).toISOString() !== data.decidedAt ||
        Date.parse(data.decidedAt) > Date.now()) return 'pending'
    if (data.decision === 'denied') return 'denied'
    return data.decision === 'granted' && data.consentVersion === consentVersion ? 'granted' : 'pending'
  } catch { return 'pending' }
}

export function snapshot() { return state }

export function refresh() {
  const next = blocked ? 'error' : read()
  if (state === next) return
  state = next
  listeners.forEach(notify => notify())
}

// Notifications never grant access. Re-read the current record even for delayed storage events.
export function subscribe(notify: () => void) {
  listeners.add(notify)
  if (listeners.size === 1) {
    window.addEventListener('storage', refresh)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    try {
      channel = new BroadcastChannel(key)
      channel.onmessage = ({ data }) => {
        if (data === 'block') blocked = true
        refresh()
      }
    } catch { /* Storage events remain available. */ }
    refresh()
  }
  return () => {
    listeners.delete(notify)
    if (listeners.size) return
    window.removeEventListener('storage', refresh)
    window.removeEventListener('pageshow', refresh)
    document.removeEventListener('visibilitychange', refresh)
    channel?.close()
    channel = undefined
  }
}

export function choose(decision: Decision) {
  blocked = true
  if (isConsentVersion(consentVersion)) {
    try {
      const record = JSON.stringify({ decision, consentVersion, decidedAt: new Date().toISOString() })
      localStorage.setItem(key, record)
      blocked = localStorage.getItem(key) !== record || read() !== decision
    } catch { /* A failed write must never unlock the previous grant. */ }
  }
  if (blocked && decision === 'denied') {
    try { localStorage.removeItem(key) } catch { /* Keep this tab blocked. */ }
  }
  refresh()
  try { channel?.postMessage(blocked ? 'block' : 'refresh') } catch { /* Best effort only. */ }
}

export const analytics = createAnalytics(() => {
  refresh()
  return state === 'granted'
})
