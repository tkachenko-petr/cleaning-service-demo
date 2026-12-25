import { calculateCleaningOrder } from './cleaningOrder'
import { cleaningServices } from './cleaningServices'

export type CalculatorDetails = {
  area: string
  oven: boolean
  standardWindows: string
  largeWindows: string
  panoramicWindows: string
  nonstandardWindows: string
}

export const emptyCalculatorDetails: CalculatorDetails = {
  area: '',
  oven: false,
  standardWindows: '',
  largeWindows: '',
  panoramicWindows: '',
  nonstandardWindows: '',
}

export function serviceFromSearch(search: string) {
  return new URLSearchParams(search).get('service') ?? cleaningServices[0].id
}

function windowQuantity(input: string) {
  const value = input.trim()
  if (value === '') return 0
  return /^\d+$/.test(value) ? Number(value) : NaN
}

export function calculateDraft(serviceId: string, details: CalculatorDetails) {
  return calculateCleaningOrder({
    serviceId,
    area: details.area,
    extras: {
      oven: details.oven,
      standardWindows: windowQuantity(details.standardWindows),
      largeWindows: windowQuantity(details.largeWindows),
      panoramicWindows: windowQuantity(details.panoramicWindows),
      nonstandardWindows: windowQuantity(details.nonstandardWindows),
    },
  })
}
