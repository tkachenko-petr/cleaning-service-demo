import { describe, expect, it } from 'vitest'
import { calculateCleaningCost } from './cleaningCalculator'
import { cleaningExtras } from './cleaningExtras'
import { calculateCleaningOrder, type CleaningOrderInput } from './cleaningOrder'

describe('расчёт заказа с дополнительными услугами', () => {
  it('добавляет одну чистку духовки к генеральной уборке 50 м²', () => {
    expect(calculateCleaningOrder({ serviceId: 'general', area: '50', extras: { oven: true } })).toMatchObject({
      ok: true, extrasPrices: { oven: 800, total: 800 }, knownPrice: 11800, totalPrice: 11800, requiresIndividualQuote: false,
    })
  })

  it('прибавляет три стандартные створки, одну увеличенную и духовку после применения минимума', () => {
    const result = calculateCleaningOrder({
      serviceId: 'maintenance', area: '25', extras: { standardWindows: 3, largeWindows: 1, oven: true },
    })
    expect(result).toMatchObject({
      ok: true,
      base: { priceByArea: 2750, basePrice: 3500, minimumApplied: true },
      extrasPrices: { standardWindows: 1500, largeWindows: 800, oven: 800, total: 3100 },
      knownPrice: 6600, totalPrice: 6600, requiresIndividualQuote: false,
    })
  })

  it('сохраняет базовый расчёт и точность дробной площади, когда дополнительные услуги не выбраны', () => {
    const base = calculateCleaningCost('general', '27,3')
    expect(calculateCleaningOrder({ serviceId: 'general', area: '27,3' })).toMatchObject({
      ok: true, base, extrasPrices: { standardWindows: 0, largeWindows: 0, oven: 0, total: 0 },
      knownPrice: 6006, totalPrice: 6006, requiresIndividualQuote: false,
    })
  })

  it.each([
    ['standardWindows', 500],
    ['largeWindows', 800],
  ] as const)('добавляет %s по тарифу за одну створку', (field, price) => {
    expect(calculateCleaningOrder({ serviceId: 'maintenance', area: '40', extras: { [field]: 1 } })).toMatchObject({
      ok: true, extrasPrices: { [field]: price, total: price }, totalPrice: 4400 + price,
    })
  })

  it('принимает ровно 20 стандартных и увеличенных створок суммарно', () => {
    expect(calculateCleaningOrder({ serviceId: 'maintenance', area: '40', extras: { standardWindows: 12, largeWindows: 8 } })).toMatchObject({
      ok: true, extrasPrices: { total: 12400 }, totalPrice: 16800,
    })
  })

  it('отклоняет 21 стандартную или увеличенную створку суммарно', () => {
    expect(calculateCleaningOrder({ serviceId: 'maintenance', area: '40', extras: { standardWindows: 12, largeWindows: 9 } })).toMatchObject({
      ok: false, code: 'window_limit', message: expect.stringContaining('20'),
    })
  })

  it('считает явные нули отсутствием окон', () => {
    expect(calculateCleaningOrder({
      serviceId: 'general', area: '50', extras: { standardWindows: 0, largeWindows: 0, panoramicWindows: 0, nonstandardWindows: 0 },
    })).toMatchObject({ ok: true, knownPrice: 11000, totalPrice: 11000, requiresIndividualQuote: false })
  })
})

describe('индивидуальная стоимость', () => {
  it('показывает известную часть для генеральной уборки 60 м² с двумя панорамными окнами', () => {
    expect(calculateCleaningOrder({ serviceId: 'general', area: '60', extras: { panoramicWindows: 2 } })).toMatchObject({
      ok: true, base: { basePrice: 13200 }, selection: { panoramicWindows: 2 }, extrasPrices: { total: 0 },
      knownPrice: 13200, totalPrice: null, requiresIndividualQuote: true, message: expect.stringContaining('менеджером'),
    })
  })

  it('сохраняет оба вида нестандартных окон и прибавляет только оценённые услуги', () => {
    expect(calculateCleaningOrder({
      serviceId: 'maintenance', area: '25',
      extras: { standardWindows: 1, largeWindows: 1, oven: true, panoramicWindows: 2, nonstandardWindows: 3 },
    })).toMatchObject({
      ok: true,
      selection: { standardWindows: 1, largeWindows: 1, oven: true, panoramicWindows: 2, nonstandardWindows: 3 },
      extrasPrices: { standardWindows: 500, largeWindows: 800, oven: 800, total: 2100 },
      knownPrice: 5600, totalPrice: null, requiresIndividualQuote: true,
    })
    expect(cleaningExtras.windows.panoramic.pricePerSash).toBeNull()
    expect(cleaningExtras.windows.nonstandard.pricePerSash).toBeNull()
  })

  it('не включает индивидуальные окна в лимит автоматически оцениваемых створок', () => {
    expect(calculateCleaningOrder({
      serviceId: 'maintenance', area: '40', extras: { standardWindows: 12, largeWindows: 8, nonstandardWindows: 1 },
    })).toMatchObject({ ok: true, knownPrice: 16800, totalPrice: null, requiresIndividualQuote: true })
  })

  it('отправляет заказ только на окна на индивидуальную оценку без автоматических начислений', () => {
    expect(calculateCleaningOrder({ serviceId: null, extras: { standardWindows: 2, largeWindows: 1, panoramicWindows: 1 } })).toMatchObject({
      ok: true, selection: { standardWindows: 2, largeWindows: 1, panoramicWindows: 1 }, base: null, extrasPrices: null,
      knownPrice: null, totalPrice: null, requiresIndividualQuote: true, message: expect.stringContaining('только окон'),
    })
  })

  it.each([{}, { oven: true }, { standardWindows: 1, oven: true }])('требует базовую уборку при недопустимом выборе %j', (extras) => {
    expect(calculateCleaningOrder({ serviceId: null, extras })).toMatchObject({ ok: false, code: 'base_required' })
  })
})

describe('проверка входных данных заказа', () => {
  it('возвращает лимит створок и фактическую сумму для обоих полей', () => {
    const message = 'В сумме можно указать не более 20 створок. Сейчас указано 134'
    expect(calculateCleaningOrder({ serviceId: 'general', area: '40', extras: { standardWindows: 56, largeWindows: 78 } })).toMatchObject({
      ok: false, code: 'window_limit', message, windowErrors: { fields: {}, limit: message },
    })
  })

  it('сохраняет общий лимит вместе с ошибками других окон', () => {
    const result = calculateCleaningOrder({
      serviceId: 'general', area: '40', extras: { standardWindows: 56, largeWindows: 78, panoramicWindows: -1, nonstandardWindows: 2.5 },
    })
    expect(result).toMatchObject({
      ok: false, code: 'invalid_window_quantity', field: 'panoramicWindows',
      windowErrors: {
        fields: { panoramicWindows: expect.any(String), nonstandardWindows: expect.any(String) },
        limit: 'В сумме можно указать не более 20 створок. Сейчас указано 134',
      },
    })
  })

  it('показывает ошибки обоих полей, когда сумма створок ещё не определена', () => {
    const result = calculateCleaningOrder({ serviceId: 'general', area: '40', extras: { standardWindows: -1, largeWindows: 1.5 } })
    expect(result).toMatchObject({
      ok: false, code: 'invalid_window_quantity',
      windowErrors: { fields: { standardWindows: expect.any(String), largeWindows: expect.any(String) } },
    })
    if (!result.ok && 'windowErrors' in result) expect(result.windowErrors.limit).toBeUndefined()
  })

  it.each([
    ['standardWindows', -1],
    ['largeWindows', 2.5],
    ['standardWindows', '2'],
    ['standardWindows', NaN],
    ['largeWindows', Infinity],
    ['largeWindows', null],
    ['panoramicWindows', true],
    ['nonstandardWindows', Number.MAX_SAFE_INTEGER + 1],
  ] as const)('отклоняет некорректное количество %s: %j', (field, value) => {
    const input = { serviceId: 'general', area: '40', extras: { [field]: value } } as unknown as CleaningOrderInput
    expect(calculateCleaningOrder(input)).toMatchObject({ ok: false, code: 'invalid_window_quantity', field })
  })

  it.each([2, 'true', null])('отклоняет некорректный выбор духовки %j', (oven) => {
    const input = { serviceId: 'general', area: '40', extras: { oven } } as unknown as CleaningOrderInput
    expect(calculateCleaningOrder(input)).toMatchObject({ ok: false, code: 'invalid_oven' })
  })

  it.each([{ value: null }, { value: [] }, { value: 'windows' }])('отклоняет дополнительные услуги в формате $value', ({ value }) => {
    const input = { serviceId: 'general', area: '40', extras: value } as unknown as CleaningOrderInput
    expect(calculateCleaningOrder(input)).toMatchObject({ ok: false, code: 'invalid_extras' })
  })

  it.each([{ value: null }, { value: [] }, { value: { area: '40' } }, { value: { serviceId: 'general', area: 40 } }])('отклоняет заказ в формате $value', ({ value }) => {
    expect(calculateCleaningOrder(value as unknown as CleaningOrderInput)).toMatchObject({ ok: false, code: 'invalid_order' })
  })

  it.each([['general', '300.1'], ['general', ''], ['unknown', '40']])('сохраняет базовую ошибку для %s и площади %j', (serviceId, area) => {
    expect(calculateCleaningOrder({ serviceId, area })).toEqual(calculateCleaningCost(serviceId, area))
  })
})
