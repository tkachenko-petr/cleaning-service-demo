import type { cleaningServices } from './cleaningServices'
import type { CleaningExtrasSelection } from './cleaningOrder'
import type { RequestOrder } from './requestOrder'
import type { RequestConsent } from './requestConsent'
import type { CallbackTime } from './callbackTime'
import { validateRequestContacts, type RequestContacts, type RequestContactsResult } from './requestValidation'

type QuickServiceId = (typeof cleaningServices)[number]['id'] | ''
export type RequestExtra = keyof CleaningExtrasSelection

type SubmittedOrder =
  | { kind: 'quick'; serviceId: QuickServiceId; extras: readonly RequestExtra[]; requiresIndividualQuote: boolean }
  | (Extract<RequestOrder, { kind: 'calculated' }> & { requiresIndividualQuote: false })
  | (Extract<RequestOrder, { kind: 'individual' }> & { requiresIndividualQuote: true; totalPrice: null })

export type RequestData = { contacts: RequestContacts; order: SubmittedOrder }
export type RequestAttemptData = RequestData & { consent?: RequestConsent; callbackTime?: CallbackTime }
export type RequestPayload = Readonly<RequestAttemptData & { idempotencyKey: string; callbackTime: CallbackTime }>

export function prepareRequestData(
  contacts: RequestContacts,
  order: RequestOrder,
  previousCalculation: boolean,
  quick: { serviceId: QuickServiceId; extras: readonly RequestExtra[] },
): { kind: 'ready'; data: RequestData } | { kind: 'stale' } | { kind: 'invalid'; validation: Extract<RequestContactsResult, { ok: false }> } {
  const validation = validateRequestContacts(contacts)
  if (!validation.ok) return { kind: 'invalid', validation }
  if (previousCalculation) return { kind: 'stale' }

  const submittedOrder: SubmittedOrder = order.kind === 'quick'
    ? {
      kind: 'quick',
      serviceId: quick.serviceId,
      extras: [...quick.extras].sort(),
      requiresIndividualQuote: quick.extras.includes('panoramicWindows') || quick.extras.includes('nonstandardWindows'),
    }
    : order.kind === 'calculated'
      ? { ...order, requiresIndividualQuote: false }
      : { ...order, requiresIndividualQuote: true, totalPrice: null }

  return { kind: 'ready', data: { contacts: validation.data, order: submittedOrder } }
}

export function requestSignature(data: RequestAttemptData): string {
  return JSON.stringify({
    contacts: data.contacts, order: data.order, consent: data.consent, callbackTime: data.callbackTime ?? null,
  }, (_key, value: unknown) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return value
    return Object.fromEntries(Object.entries(value).sort(([first], [second]) => first.localeCompare(second)))
  })
}

function createIdempotencyKey(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function freezeSnapshot<T extends object>(value: T): Readonly<T> {
  for (const child of Object.values(value)) {
    if (child !== null && typeof child === 'object') freezeSnapshot(child)
  }
  return Object.freeze(value)
}

export function createRequestPayload(data: RequestAttemptData, previous: RequestPayload | null, createKey = createIdempotencyKey): RequestPayload {
  if (previous && requestSignature(previous) === requestSignature(data)) return previous
  return freezeSnapshot({ ...structuredClone(data), callbackTime: data.callbackTime ?? null, idempotencyKey: createKey() })
}
