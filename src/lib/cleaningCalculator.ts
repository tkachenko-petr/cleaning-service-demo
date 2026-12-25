import { cleaningServices } from './cleaningServices.js'

const MIN_AREA = 1
const MAX_AREA = 300
const TENTHS_PER_SQUARE_METER = 10

const areaErrorMessages = {
  area_required: 'Введите площадь в квадратных метрах.',
  area_format: 'Введите площадь числом, например 40 или 27,3.',
  area_too_small: `Площадь должна быть не меньше ${MIN_AREA} м².`,
  area_too_large: `Для площади больше ${MAX_AREA} м² обратитесь к менеджеру.`,
  area_precision: 'Укажите не более одного знака после запятой или точки.',
} as const

type AreaErrorCode = keyof typeof areaErrorMessages
type AreaError = { ok: false; code: AreaErrorCode; message: string }
type AreaResult = AreaError | { ok: true; area: number; areaTenths: number }
type CleaningServiceId = (typeof cleaningServices)[number]['id']

export type CleaningCalculationResult =
  | AreaError
  | { ok: false; code: 'unknown_service'; message: string }
  | {
      ok: true
      serviceId: CleaningServiceId
      area: number
      priceByArea: number
      basePrice: number
      minimumApplied: boolean
    }

function areaError(code: AreaErrorCode): AreaError {
  return { ok: false, code, message: areaErrorMessages[code] }
}

export function normalizeArea(rawArea: string): AreaResult {
  const input = rawArea.trim()
  if (!input) return areaError('area_required')

  const match = /^(-?)(\d+)(?:[.,](\d+))?$/.exec(input)
  if (!match) return areaError('area_format')

  const [, sign, wholePart, fraction = ''] = match
  const whole = Number(wholePart)

  if (sign === '-' || whole < MIN_AREA) return areaError('area_too_small')
  if (whole > MAX_AREA || (whole === MAX_AREA && /[1-9]/.test(fraction))) {
    return areaError('area_too_large')
  }
  if (fraction.length > 1) return areaError('area_precision')

  const areaTenths = whole * TENTHS_PER_SQUARE_METER + Number(fraction || '0')
  return { ok: true, area: areaTenths / TENTHS_PER_SQUARE_METER, areaTenths }
}

export function findCleaningService(serviceId: string) {
  return cleaningServices.find((service) => service.id === serviceId)
}

export function calculateCleaningCost(serviceId: string, rawArea: string): CleaningCalculationResult {
  const service = findCleaningService(serviceId)
  if (!service) {
    return { ok: false, code: 'unknown_service', message: 'Выберите доступный вид уборки.' }
  }

  const normalized = normalizeArea(rawArea)
  if (!normalized.ok) return normalized

  const priceByArea = Math.round(normalized.areaTenths * service.pricePerSquareMeter / TENTHS_PER_SQUARE_METER)
  return {
    ok: true,
    serviceId: service.id,
    area: normalized.area,
    priceByArea,
    basePrice: Math.max(priceByArea, service.minimumPrice),
    minimumApplied: priceByArea < service.minimumPrice,
  }
}
