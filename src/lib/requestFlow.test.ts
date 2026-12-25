import { expect, it, vi } from 'vitest'
import { createRequestFlow } from './requestFlow'
import type { RequestPayload } from './requestSubmission'

it('подменяет контакты до регистрации и не дублирует заявку при повторе', async () => {
  const sendMock = vi.fn(async (_payload: RequestPayload) => ({
    status: 'registered' as const, requestId: 'DEMO-0001',
  }))
  const flow = createRequestFlow({ sendMock })
  const data = {
    contacts: { name: 'Анна', phone: '+70001234567' },
    order: { kind: 'quick', serviceId: '', extras: [], requiresIndividualQuote: false },
  } as const
  await flow.submit(data)
  await flow.submit(data)
  expect(sendMock).toHaveBeenCalledTimes(1)
  expect(sendMock.mock.calls[0][0].contacts).toEqual({ name: 'Учебный Пример', phone: '+70000000000' })
  expect(flow.reset()).toBe(true)
})
