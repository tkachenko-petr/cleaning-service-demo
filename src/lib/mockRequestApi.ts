import { requestSignature, type RequestPayload } from './requestSubmission'
import { currentRequestConsentVersion } from './requestConsent'
import { isCallbackTime } from './callbackTime'

export const mockRequestScenarios = [
  { id: 'success', label: 'Успех / успешный повтор' },
  { id: 'slow', label: 'Задержка ответа' },
  { id: 'reject', label: 'Подтверждённый отказ' },
  { id: 'lose-before', label: 'Потеря ответа до регистрации' },
  { id: 'lose-after', label: 'Потеря ответа после регистрации' },
] as const

export type MockRequestScenario = (typeof mockRequestScenarios)[number]['id']
export type MockRequestResult =
  | { status: 'registered'; requestId: string }
  | { status: 'rejected'; reason: 'simulated' | 'key-conflict' | 'consent' | 'callback-time' }
  | { status: 'unknown' }

type Entry = { signature: string; requestId?: string; pending?: Promise<MockRequestResult> }

export function createMockRequestApi(
  wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  currentVersion = currentRequestConsentVersion,
) {
  const entries = new Map<string, Entry>()
  let sequence = 0

  return async function submit(payload: RequestPayload, scenario: MockRequestScenario = 'success'): Promise<MockRequestResult> {
    if (!isCallbackTime(payload.callbackTime)) return { status: 'rejected', reason: 'callback-time' }
    const signature = requestSignature(payload)
    const existing = entries.get(payload.idempotencyKey)
    if (!existing) {
      const version = currentVersion()
      if (!version || payload.consent?.granted !== true || payload.consent.version !== version) {
        return { status: 'rejected', reason: 'consent' }
      }
    }
    const entry = existing ?? { signature }
    if (entry.signature !== signature) return { status: 'rejected', reason: 'key-conflict' }
    if (entry.requestId) return { status: 'registered', requestId: entry.requestId }
    if (entry.pending) return entry.pending

    entries.set(payload.idempotencyKey, entry)
    entry.pending = (async (): Promise<MockRequestResult> => {
      await wait(scenario === 'slow' ? 3500 : 650)
      if (scenario === 'reject') return { status: 'rejected', reason: 'simulated' }
      if (scenario === 'lose-before') return { status: 'unknown' }

      entry.requestId = `DEMO-${String(++sequence).padStart(4, '0')}`
      if (scenario === 'lose-after') return { status: 'unknown' }
      return { status: 'registered', requestId: entry.requestId }
    })()

    try {
      return await entry.pending
    } finally {
      delete entry.pending
    }
  }
}

export const submitMockRequest = createMockRequestApi()
