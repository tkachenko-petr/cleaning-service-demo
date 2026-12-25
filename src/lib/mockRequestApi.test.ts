import { describe, expect, it, vi } from 'vitest'
import { callbackTimeOptions } from './callbackTime'
import { createMockRequestApi as makeMockRequestApi } from './mockRequestApi'
import type { RequestPayload } from './requestSubmission'

const payload: RequestPayload = {
  idempotencyKey: 'demo-key-one',
  callbackTime: null,
  consent: { granted: true, version: '1.2' },
  contacts: { name: 'Анна', phone: '+70001234567' },
  order: { kind: 'quick', serviceId: '', extras: [], requiresIndividualQuote: false },
}
const registered = { status: 'registered', requestId: 'DEMO-0001' }
const noDelay = () => Promise.resolve()
const createMockRequestApi = (wait = noDelay) => makeMockRequestApi(wait, () => '1.2')

describe('локальный Mock API', () => {
  it.each(callbackTimeOptions)('принимает время «$label»', async ({ value }) => {
    expect(await createMockRequestApi()({ ...payload, callbackTime: value })).toEqual(registered)
  })

  it.each(['', '09:00–12:00', '19_21', undefined, 42])('отклоняет недопустимое время %s без регистрации', async (value) => {
    const submit = createMockRequestApi()
    const invalid = { ...payload, callbackTime: value } as RequestPayload
    expect(await submit(invalid)).toEqual({ status: 'rejected', reason: 'callback-time' })
    expect(await submit(payload)).toEqual(registered)
  })

  it('проверяет исходное время неопределённой попытки по ключу', async () => {
    const submit = createMockRequestApi()
    const original = { ...payload, callbackTime: '09_12' } as const
    expect(await submit(original, 'lose-after')).toEqual({ status: 'unknown' })
    expect(await submit({ ...original, callbackTime: '15_19' })).toEqual({ status: 'rejected', reason: 'key-conflict' })
    expect(await submit(original)).toEqual(registered)
  })

  it('проверяет согласие и редакцию до новой операции, сохраняя исходную редакцию неопределённого повтора', async () => {
    let active = '1.2'
    const submit = makeMockRequestApi(noDelay, () => active)
    const rejected = { status: 'rejected', reason: 'consent' }
    expect(await submit({ ...payload, consent: undefined })).toEqual(rejected)
    expect(await submit({ ...payload, consent: { granted: true, version: '0.1' } })).toEqual(rejected)
    expect(await submit(payload, 'lose-before')).toEqual({ status: 'unknown' })
    active = '1.3'
    expect(await submit({ ...payload, consent: { granted: true, version: active } })).toEqual({ status: 'rejected', reason: 'key-conflict' })
    expect(await submit(payload)).toEqual(registered)
    expect(await submit({ ...payload, idempotencyKey: 'new' })).toEqual(rejected)
    expect(await makeMockRequestApi(noDelay, () => undefined)(payload)).toEqual(rejected)
  })
  it('регистрирует заявку и возвращает прежний DEMO-номер на повторе', async () => {
    const submit = createMockRequestApi(noDelay)
    expect(await submit(payload)).toEqual(registered)
    expect(await submit(payload)).toEqual(registered)
  })

  it('объединяет одновременные попытки и регистрирует только одну заявку', async () => {
    let release!: () => void
    const wait = vi.fn(() => new Promise<void>((resolve) => { release = resolve }))
    const submit = createMockRequestApi(wait)
    const both = Promise.all([submit(payload), submit(payload)])
    expect(wait).toHaveBeenCalledTimes(1)
    release()
    expect(await both).toEqual([registered, registered])
  })

  it('отклоняет изменённые данные с тем же ключом до завершения и после регистрации', async () => {
    const submit = createMockRequestApi(noDelay)
    const pending = submit(payload)
    const changed = { ...payload, contacts: { ...payload.contacts, name: 'Ольга' } }
    const rejection = { status: 'rejected', reason: 'key-conflict' }
    expect(await submit(changed)).toEqual(rejection)
    expect(await pending).toEqual(registered)
    expect(await submit(changed)).toEqual(rejection)
  })

  it('использует управляемую задержку для медленного ответа', async () => {
    const wait = vi.fn(noDelay)
    expect(await createMockRequestApi(wait)(payload, 'slow')).toEqual(registered)
    expect(wait).toHaveBeenCalledWith(3500)
  })

  it('отдельно возвращает подтверждённый отказ и разрешает успешный повтор', async () => {
    const submit = createMockRequestApi(noDelay)
    expect(await submit(payload, 'reject')).toEqual({ status: 'rejected', reason: 'simulated' })
    expect(await submit(payload)).toEqual(registered)
  })

  it('после потери ответа до регистрации впервые регистрирует заявку при повторе', async () => {
    const submit = createMockRequestApi(noDelay)
    expect(await submit(payload, 'lose-before')).toEqual({ status: 'unknown' })
    expect(await submit({ ...payload, idempotencyKey: 'probe' })).toEqual(registered)
    expect(await submit(payload)).toEqual({ status: 'registered', requestId: 'DEMO-0002' })
  })

  it('после потери ответа после регистрации находит прежний номер, не создавая дубликат', async () => {
    const submit = createMockRequestApi(noDelay)
    expect(await submit(payload, 'lose-after')).toEqual({ status: 'unknown' })
    expect(await submit(payload, 'lose-after')).toEqual(registered)
    expect(await submit({ ...payload, idempotencyKey: 'new-request' })).toEqual({ status: 'registered', requestId: 'DEMO-0002' })
  })
})
