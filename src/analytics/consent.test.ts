import { afterEach, expect, test, vi } from 'vitest'
import { analytics, choose, refresh, snapshot } from './consent'

afterEach(() => vi.unstubAllGlobals())

test('a silent failure to replace an old grant also triggers removal', () => {
  let raw: string | null = JSON.stringify({ decision: 'granted', consentVersion: '0.1', decidedAt: new Date().toISOString() })
  vi.stubGlobal('localStorage', {
    getItem: () => raw,
    setItem() {},
    removeItem() { raw = null },
  })
  choose('denied')
  expect(raw).toBeNull()
  expect(analytics.track('request_success')).toBe(false)
})

test('only a verified persisted grant enables events, failed revocation stays off', () => {
  let raw: string | null = null
  let broken = false
  vi.stubGlobal('localStorage', {
    getItem: () => raw,
    setItem(_key: string, value: string) {
      if (broken) throw Error()
      raw = value
    },
    removeItem() { throw Error() },
  })
  choose('denied')
  raw = null
  refresh()
  expect(snapshot()).toBe('pending')
  expect(analytics.track('request_success')).toBe(false)
  choose('granted')
  expect(analytics.track('request_success')).toBe(true)
  const grant = JSON.parse(String(raw))
  expect(grant.consentVersion).toBe('0.1')
  for (const bad of ['{', 'null', '[]', JSON.stringify({ ...grant, decidedAt: 'bad' }),
    JSON.stringify({ ...grant, consentVersion: '0.0' }), JSON.stringify({ ...grant, extra: true })]) {
    raw = bad
    expect(analytics.track('request_success')).toBe(false)
  }
  choose('granted')
  broken = true
  choose('denied')
  refresh()
  expect(snapshot()).toBe('error')
  expect(analytics.track('request_success')).toBe(false)
  choose('granted')
  expect(analytics.track('request_success')).toBe(false)
  broken = false
  choose('granted')
  expect(analytics.track('request_success')).toBe(true)
})
