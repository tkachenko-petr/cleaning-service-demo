import type { CleaningOrderResult } from './cleaningOrder'

type Calculation = Extract<CleaningOrderResult, { ok: true }>

export type RequestOrder =
  | { kind: 'quick' }
  | { kind: 'calculated'; calculation: Extract<Calculation, { requiresIndividualQuote: false }> }
  | { kind: 'individual'; calculation: Extract<Calculation, { requiresIndividualQuote: true }> | null }

export type RequestSource =
  | { kind: 'quick' | 'individual' }
  | { kind: 'calculator'; result: CleaningOrderResult }

export function createRequestOrder(source: RequestSource): RequestOrder {
  if (source.kind === 'individual') return { kind: 'individual', calculation: null }
  if (source.kind !== 'calculator' || !source.result.ok) return { kind: 'quick' }

  const calculation = source.result
  // The calculator creates a new result on each change. Keep this version until the next explicit transfer.
  return calculation.requiresIndividualQuote ? { kind: 'individual', calculation } : { kind: 'calculated', calculation }
}

export function hasPreviousCalculation(order: RequestOrder, current: CleaningOrderResult): boolean {
  if (order.kind === 'quick' || !order.calculation) return false
  return !current.ok || JSON.stringify(order.calculation) !== JSON.stringify(current)
}
