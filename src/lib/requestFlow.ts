import { submitMockRequest, type MockRequestScenario } from './mockRequestApi'
import { createRequestPayload, type RequestAttemptData, type RequestPayload } from './requestSubmission'

export type SubmissionState =
  | { status: 'idle' | 'sending' | 'rejected' | 'unknown' }
  | { status: 'registered'; requestId: string }

type Options = {
  publish?: (state: SubmissionState) => void
  sendMock?: typeof submitMockRequest
}

export function hasUnconfirmedRequest(state: SubmissionState) {
  return state.status === 'unknown'
}

export function locksRequest(state: SubmissionState) {
  return state.status !== 'idle' && state.status !== 'rejected'
}

export function createRequestFlow({ publish, sendMock = submitMockRequest }: Options) {
  let current: SubmissionState = { status: 'idle' }
  let payload: RequestPayload | null = null
  function update(next: SubmissionState) {
    current = next
    publish?.(current)
  }

  async function send(scenario?: MockRequestScenario) {
    if (!payload || current.status === 'sending') return
    const resolvingUnknown = hasUnconfirmedRequest(current)
    update({ status: 'sending' })
    try {
      const result = await sendMock(payload, scenario)
      if (result.status === 'rejected' && resolvingUnknown) update({ status: 'unknown' })
      else if (result.status === 'rejected') update({ status: 'rejected' })
      else if (result.status === 'unknown') update({ status: 'unknown' })
      else update(result)
    } catch {
      update({ status: 'unknown' })
    }
  }

  return {
    state: () => current,
    async submit(data: RequestAttemptData, scenario?: MockRequestScenario) {
      if (locksRequest(current)) return
      // Validate in the form, but keep only fictional contacts in the mock registry.
      const contacts = { name: 'Учебный Пример', phone: '+70000000000' }
      payload = createRequestPayload({ ...data, contacts }, payload)
      await send(scenario)
    },
    async retry(scenario?: MockRequestScenario) {
      if (hasUnconfirmedRequest(current)) await send(scenario)
    },
    clearRejection() {
      if (current.status === 'rejected') update({ status: 'idle' })
    },
    reset() {
      if (current.status !== 'registered') return false
      payload = null

      update({ status: 'idle' })
      return true
    },
  }
}
