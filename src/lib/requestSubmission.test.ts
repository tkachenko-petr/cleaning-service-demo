import { describe, expect, it } from 'vitest'
import { calculateCleaningOrder } from './cleaningOrder'
import { createRequestOrder } from './requestOrder'
import { createRequestPayload, prepareRequestData } from './requestSubmission'

const contacts = { name: '  Анна-Мария  ', phone: '8 (000) 123-45-67' }
const quick = { serviceId: 'maintenance', extras: ['oven', 'largeWindows'] } as const
const quickOrder = createRequestOrder({ kind: 'quick' })

describe('данные тестовой заявки', () => {
  it('нормализует контакты и сохраняет выбранные услуги быстрой заявки без суммы', () => {
    expect(prepareRequestData(contacts, quickOrder, false, quick)).toEqual({
      kind: 'ready', data: {
        contacts: { name: 'Анна-Мария', phone: '+70001234567' },
        order: { kind: 'quick', serviceId: 'maintenance', extras: ['largeWindows', 'oven'], requiresIndividualQuote: false },
      },
    })
  })

  it('отклоняет оба неверных поля и не формирует данные отправки', () => {
    expect(prepareRequestData({ name: '', phone: '123' }, quickOrder, false, quick)).toMatchObject({
      kind: 'invalid', validation: { ok: false, errors: { name: { code: 'name_required' }, phone: { code: 'phone_length' } } },
    })
  })

  it.each(['panoramicWindows', 'nonstandardWindows'] as const)('отмечает %s в быстрой заявке для индивидуального расчёта без суммы', (extra) => {
    const result = prepareRequestData(contacts, quickOrder, false, { serviceId: '', extras: [extra] })
    expect(result).toMatchObject({
      kind: 'ready', data: { order: { kind: 'quick', extras: [extra], requiresIndividualQuote: true } },
    })
    if (result.kind === 'ready') expect(result.data.order).not.toHaveProperty('totalPrice')
  })

  it('передаёт расчёт с его видом уборки, площадью, доплатами и итогом', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '50', extras: { oven: true } })
    const order = createRequestOrder({ kind: 'calculator', result })
    expect(prepareRequestData(contacts, order, false, quick)).toMatchObject({
      kind: 'ready', data: { order: { kind: 'calculated', requiresIndividualQuote: false, calculation: {
        base: { serviceId: 'general', area: 50 }, selection: { oven: true }, totalPrice: 11800,
      } } },
    })
    expect(prepareRequestData(contacts, order, true, quick)).toEqual({ kind: 'stale' })
  })

  it('передаёт известную часть индивидуального расчёта, сохраняя итог null', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '60', extras: { panoramicWindows: 2 } })
    const order = createRequestOrder({ kind: 'calculator', result })
    expect(prepareRequestData(contacts, order, false, quick)).toMatchObject({
      kind: 'ready', data: { order: { kind: 'individual', requiresIndividualQuote: true, totalPrice: null,
        calculation: { knownPrice: 13200, totalPrice: null, selection: { panoramicWindows: 2 } } } },
    })
  })

  it('формирует индивидуальную заявку без автоматического расчёта', () => {
    const order = createRequestOrder({ kind: 'individual' })
    expect(prepareRequestData(contacts, order, false, quick)).toMatchObject({
      kind: 'ready', data: { order: { kind: 'individual', requiresIndividualQuote: true, totalPrice: null, calculation: null } },
    })
  })

  it('переиспользует ключ для одинаковых данных и создаёт новый для новой заявки', () => {
    const prepared = prepareRequestData(contacts, quickOrder, false, quick)
    if (prepared.kind !== 'ready') throw new Error('Expected valid request data')
    let nextKey = 0
    const key = () => String(++nextKey)
    const first = createRequestPayload(prepared.data, null, key)
    expect(createRequestPayload(prepared.data, first, key)).toBe(first)
    const next = createRequestPayload(prepared.data, null, key)
    expect(next.idempotencyKey).toBe('2')
    const changed = createRequestPayload({ ...prepared.data, contacts: { ...prepared.data.contacts, name: 'Ольга' } }, first, key)
    expect(changed.idempotencyKey).toBe('3')
    prepared.data.contacts.name = 'Другой ввод'
    expect(first.contacts.name).toBe('Анна-Мария')
    const withConsent = createRequestPayload({ ...prepared.data, consent: { granted: true, version: '1.2' } }, first, key)
    expect(withConsent.idempotencyKey).not.toBe(first.idempotencyKey)
    expect(Object.isFrozen(withConsent)).toBe(true)
    expect(Object.isFrozen(withConsent.contacts)).toBe(true)
    expect(Object.isFrozen(withConsent.consent)).toBe(true)
  })

  it('замораживает время в снимке', () => {
    const prepared = prepareRequestData(contacts, quickOrder, false, quick)
    if (prepared.kind !== 'ready') throw new Error('Expected valid request data')
    let nextKey = 0
    const key = () => String(++nextKey)
    const withoutTime = createRequestPayload(prepared.data, null, key)
    expect(withoutTime.callbackTime).toBeNull()
    expect(createRequestPayload({ ...prepared.data, callbackTime: null }, withoutTime, key)).toBe(withoutTime)
    const draft = { ...prepared.data, callbackTime: '09_12' } satisfies Parameters<typeof createRequestPayload>[0]
    const withTime = createRequestPayload(draft, withoutTime, key)
    expect(withTime.idempotencyKey).not.toBe(withoutTime.idempotencyKey)
    expect(Object.isFrozen(withTime)).toBe(true)
    expect(createRequestPayload({ ...draft, callbackTime: '15_19' }, withTime, key).callbackTime).toBe('15_19')
    expect(withTime.callbackTime).toBe('09_12')
  })
})
