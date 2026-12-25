import { describe, expect, it } from 'vitest'
import { calculateDraft, emptyCalculatorDetails, serviceFromSearch } from './calculatorDraft'

describe('предварительный выбор уборки из URL', () => {
  it.each(['maintenance', 'general', 'post-renovation'])('выбирает услугу %s из параметра service', (serviceId) => {
    expect(serviceFromSearch(`?service=${serviceId}`)).toBe(serviceId)
  })

  it('выбирает поддерживающую уборку при отсутствии параметра', () => {
    expect(serviceFromSearch('?source=homepage')).toBe('maintenance')
  })

  it.each(['unknown', ''])('сохраняет некорректный параметр %j для сообщения об ошибке', (serviceId) => {
    const selected = serviceFromSearch(`?service=${serviceId}`)
    expect(calculateDraft(selected, { ...emptyCalculatorDetails, area: '40' })).toMatchObject({ ok: false, code: 'unknown_service' })
  })
})

describe('преобразование ввода калькулятора', () => {
  it('оставляет дробную площадь строкой и преобразует пустые поля окон в ноль', () => {
    expect(calculateDraft('general', { ...emptyCalculatorDetails, area: '27,3' })).toMatchObject({
      ok: true,
      base: { area: 27.3 },
      selection: { standardWindows: 0, largeWindows: 0 },
      totalPrice: 6006,
    })
  })

  it.each(['-1', '1,5', '1.0', '1e1', '0x2', '+2', 'abc'])('передаёт ошибку для количества %j', (quantity) => {
    expect(calculateDraft('general', { ...emptyCalculatorDetails, area: '40', standardWindows: quantity })).toMatchObject({
      ok: false, code: 'invalid_window_quantity', field: 'standardWindows',
    })
  })

  it('сохраняет исходный ввод при расчёте по другой услуге', () => {
    const details = { ...emptyCalculatorDetails, area: '25', oven: true, standardWindows: '3', largeWindows: '1' }
    expect(calculateDraft('maintenance', details)).toMatchObject({ ok: true, totalPrice: 6600 })
    expect(calculateDraft('general', details)).toMatchObject({ ok: true, totalPrice: 9100 })
    expect(details).toMatchObject({ area: '25', oven: true, standardWindows: '3', largeWindows: '1' })
  })
})
