import { calculateCleaningCost, type CleaningCalculationResult } from './cleaningCalculator.js'
import { cleaningExtras } from './cleaningExtras.js'

export type CleaningExtrasSelection = {
  oven?: boolean
  standardWindows?: number
  largeWindows?: number
  panoramicWindows?: number
  nonstandardWindows?: number
}

export type CleaningOrderInput = {
  extras?: CleaningExtrasSelection
} & ({ serviceId: string; area: string } | { serviceId: null })

type Selection = Required<CleaningExtrasSelection>
type WindowField = Exclude<keyof Selection, 'oven'>
type BaseCost = Extract<CleaningCalculationResult, { ok: true }>
type BaseError = Extract<CleaningCalculationResult, { ok: false }>

type WindowErrors = { fields: Partial<Record<WindowField, string>>; limit?: string }

type ExtrasError =
  | { ok: false; code: 'invalid_extras' | 'invalid_oven'; message: string }
  | { ok: false; code: 'window_limit'; message: string; windowErrors: WindowErrors }
  | { ok: false; code: 'invalid_window_quantity'; field: WindowField; message: string; windowErrors: WindowErrors }

type PricedOrder = {
  ok: true
  selection: Selection
  base: BaseCost
  extrasPrices: ReturnType<typeof priceKnownExtras>
  knownPrice: number
}

type IndividualQuote = { requiresIndividualQuote: true; totalPrice: null; message: string }

export type CleaningOrderResult =
  | BaseError
  | ExtrasError
  | { ok: false; code: 'invalid_order' | 'base_required'; message: string }
  | (PricedOrder & ({ requiresIndividualQuote: false; totalPrice: number } | IndividualQuote))
  | (IndividualQuote & { ok: true; selection: Selection; base: null; extrasPrices: null; knownPrice: null })

const individualQuote = {
  requiresIndividualQuote: true,
  totalPrice: null,
  message: 'Полная стоимость согласовывается с менеджером.',
} as const

export const windowFields = ['standardWindows', 'largeWindows', 'panoramicWindows', 'nonstandardWindows'] as const
const windowQuantityMessage = 'Укажите целое неотрицательное количество окон.'

export function hasIndividualWindows({ panoramicWindows, nonstandardWindows }: Pick<Selection, 'panoramicWindows' | 'nonstandardWindows'>): boolean {
  return panoramicWindows > 0 || nonstandardWindows > 0
}

export function validateCleaningExtras(extras: CleaningExtrasSelection = {}): { ok: true; selection: Selection } | ExtrasError {
  if (typeof extras !== 'object' || extras === null || Array.isArray(extras)) {
    return { ok: false, code: 'invalid_extras', message: 'Проверьте выбранные дополнительные услуги.' }
  }

  const { oven = false, standardWindows = 0, largeWindows = 0, panoramicWindows = 0, nonstandardWindows = 0 } = extras
  if (typeof oven !== 'boolean') {
    return { ok: false, code: 'invalid_oven', message: 'Чистку духовки можно выбрать один раз или убрать из заказа.' }
  }

  const selection = { oven, standardWindows, largeWindows, panoramicWindows, nonstandardWindows }
  const fields: WindowErrors['fields'] = {}
  let firstInvalidField: WindowField | undefined
  for (const field of windowFields) {
    const quantity = selection[field]
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      fields[field] = windowQuantityMessage
      firstInvalidField ??= field
    }
  }

  const maximum = cleaningExtras.windows.maximumPricedQuantity
  const windowErrors: WindowErrors = { fields }
  if (!fields.standardWindows && !fields.largeWindows && standardWindows + largeWindows > maximum) {
    const total = BigInt(standardWindows) + BigInt(largeWindows)
    windowErrors.limit = `В сумме можно указать не более ${maximum} створок. Сейчас указано ${total}`
  }
  if (firstInvalidField) {
    return { ok: false, code: 'invalid_window_quantity', field: firstInvalidField, message: windowQuantityMessage, windowErrors }
  }
  if (windowErrors.limit) {
    return { ok: false, code: 'window_limit', message: windowErrors.limit, windowErrors }
  }

  return { ok: true, selection }
}

function priceKnownExtras(selection: Selection) {
  const oven = selection.oven ? cleaningExtras.oven.price : 0
  const standardWindows = selection.standardWindows * cleaningExtras.windows.standard.pricePerSash
  const largeWindows = selection.largeWindows * cleaningExtras.windows.large.pricePerSash
  return { oven, standardWindows, largeWindows, total: oven + standardWindows + largeWindows }
}

export function calculateCleaningOrder(input: CleaningOrderInput): CleaningOrderResult {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ok: false, code: 'invalid_order', message: 'Проверьте данные заказа.' }
  }

  const validated = validateCleaningExtras(input.extras)
  if (!validated.ok) return validated
  const { selection } = validated
  const hasIndividualExtras = hasIndividualWindows(selection)

  if (input.serviceId === null) {
    if (selection.oven || !(hasIndividualExtras || selection.standardWindows > 0 || selection.largeWindows > 0)) {
      return { ok: false, code: 'base_required', message: 'Выберите базовую уборку или укажите окна для индивидуального расчёта.' }
    }
    return {
      ok: true,
      selection,
      base: null,
      extrasPrices: null,
      knownPrice: null,
      ...individualQuote,
      message: `Уборка только окон рассчитывается индивидуально. ${individualQuote.message}`,
    }
  }

  if (typeof input.serviceId !== 'string' || typeof input.area !== 'string') {
    return { ok: false, code: 'invalid_order', message: 'Проверьте вид уборки и площадь заказа.' }
  }

  const base = calculateCleaningCost(input.serviceId, input.area)
  if (!base.ok) return base

  const extrasPrices = priceKnownExtras(selection)
  const knownPrice = base.basePrice + extrasPrices.total
  const pricedOrder: PricedOrder = { ok: true, selection, base, extrasPrices, knownPrice }

  if (hasIndividualExtras) return { ...pricedOrder, ...individualQuote }
  return { ...pricedOrder, requiresIndividualQuote: false, totalPrice: knownPrice }
}
