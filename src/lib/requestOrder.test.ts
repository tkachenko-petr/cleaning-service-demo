import { describe, expect, it } from 'vitest'
import { calculateCleaningOrder } from './cleaningOrder'
import { createRequestOrder, hasPreviousCalculation } from './requestOrder'

describe('параметры заявки', () => {
  it('переносит генеральную уборку 50 м² с духовкой за 11 800 ₽', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '50', extras: { oven: true } })
    expect(createRequestOrder({ kind: 'calculator', result })).toEqual({
      kind: 'calculated',
      calculation: {
        ok: true,
        base: { ok: true, serviceId: 'general', area: 50, priceByArea: 11000, basePrice: 11000, minimumApplied: false },
        selection: { oven: true, standardWindows: 0, largeWindows: 0, panoramicWindows: 0, nonstandardWindows: 0 },
        extrasPrices: { oven: 800, standardWindows: 0, largeWindows: 0, total: 800 },
        knownPrice: 11800, totalPrice: 11800, requiresIndividualQuote: false,
      },
    })
  })

  it('переносит сумму 6 600 ₽, минимальную стоимость и количества створок', () => {
    const result = calculateCleaningOrder({ serviceId: 'maintenance', area: '25', extras: { oven: true, standardWindows: 3, largeWindows: 1 } })
    expect(createRequestOrder({ kind: 'calculator', result })).toMatchObject({
      kind: 'calculated', calculation: {
        base: { serviceId: 'maintenance', area: 25, basePrice: 3500, minimumApplied: true },
        selection: { oven: true, standardWindows: 3, largeWindows: 1 }, extrasPrices: { total: 3100 }, totalPrice: 6600,
      },
    })
  })

  it('передаёт известную часть и количества индивидуальных окон, оставляя полный итог неизвестным', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '60', extras: { panoramicWindows: 2, nonstandardWindows: 1 } })
    expect(createRequestOrder({ kind: 'calculator', result })).toMatchObject({
      kind: 'individual', calculation: {
        selection: { panoramicWindows: 2, nonstandardWindows: 1 }, knownPrice: 13200, totalPrice: null, requiresIndividualQuote: true,
      },
    })
  })

  it('создаёт быструю заявку без расчётных данных', () => {
    expect(createRequestOrder({ kind: 'quick' })).toEqual({ kind: 'quick' })
  })

  it.each([
    calculateCleaningOrder({ serviceId: 'general', area: '301' }),
    calculateCleaningOrder({ serviceId: 'general', area: '50', extras: { standardWindows: 21 } }),
  ])('открывает быструю заявку, если расчёт некорректен', (result) => {
    expect(createRequestOrder({ kind: 'calculator', result })).toEqual({ kind: 'quick' })
  })

  it('создаёт индивидуальную заявку из услуг без рассчитанной стоимости', () => {
    expect(createRequestOrder({ kind: 'individual' })).toEqual({ kind: 'individual', calculation: null })
  })

  it('оставляет предыдущую сумму до повторного переноса расчёта', () => {
    const previous = calculateCleaningOrder({ serviceId: 'general', area: '50' })
    const updated = calculateCleaningOrder({ serviceId: 'general', area: '60' })
    const order = createRequestOrder({ kind: 'calculator', result: previous })
    expect(hasPreviousCalculation(order, updated)).toBe(true)
    expect(order).toMatchObject({ calculation: { totalPrice: 11000 } })
    const updatedOrder = createRequestOrder({ kind: 'calculator', result: updated })
    expect(updatedOrder).toMatchObject({ calculation: { totalPrice: 13200 } })
    expect(hasPreviousCalculation(updatedOrder, updated)).toBe(false)
  })

  it('при переключении на быструю заявку не переносит сумму и не меняет расчёт калькулятора', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '50' })
    const order = createRequestOrder({ kind: 'calculator', result })
    const quickOrder = createRequestOrder({ kind: 'quick' })
    expect(quickOrder).toEqual({ kind: 'quick' })
    expect(order).toMatchObject({ calculation: { totalPrice: 11000 } })
    expect(result).toMatchObject({ totalPrice: 11000 })
    expect(hasPreviousCalculation(quickOrder, result)).toBe(false)
  })

  it('отмечает снимок предыдущим, если новый ввод неверен', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '50' })
    const order = createRequestOrder({ kind: 'calculator', result })
    expect(hasPreviousCalculation(order, calculateCleaningOrder({ serviceId: 'general', area: '' }))).toBe(true)
  })

  it('отличает изменение параметров от равнозначного форматирования площади', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '20' })
    const order = createRequestOrder({ kind: 'calculator', result })
    expect(hasPreviousCalculation(order, calculateCleaningOrder({ serviceId: 'general', area: '20,0' }))).toBe(false)
    expect(hasPreviousCalculation(order, calculateCleaningOrder({ serviceId: 'general', area: '21' }))).toBe(true)
  })
})
