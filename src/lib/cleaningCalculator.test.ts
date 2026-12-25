import { describe, expect, it } from 'vitest'
import { calculateCleaningCost, normalizeArea } from './cleaningCalculator'

describe('calculateCleaningCost', () => {
  it.each([
    ['maintenance', '40', 40, 4400, 4400, false],
    ['maintenance', '25', 25, 2750, 3500, true],
    ['general', '20', 20, 4400, 6000, true],
    ['general', '50', 50, 11000, 11000, false],
    ['post-renovation', '40', 40, 10400, 10400, false],
    ['general', '27,3', 27.3, 6006, 6006, false],
    ['maintenance', '1', 1, 110, 3500, true],
    ['maintenance', '300', 300, 33000, 33000, false],
    ['maintenance', '31.8', 31.8, 3498, 3500, true],
    ['maintenance', '31.9', 31.9, 3509, 3509, false],
    ['general', '27.2', 27.2, 5984, 6000, true],
    ['post-renovation', '28.8', 28.8, 7488, 7500, true],
    ['post-renovation', '28.9', 28.9, 7514, 7514, false],
  ])('рассчитывает %s для площади %s м²', (serviceId, input, area, priceByArea, basePrice, minimumApplied) => {
    expect(calculateCleaningCost(serviceId, input)).toEqual({
      ok: true, serviceId, area, priceByArea, basePrice, minimumApplied,
    })
  })

  it('сообщает о неизвестной услуге', () => {
    expect(calculateCleaningCost('unknown', '40')).toMatchObject({ ok: false, code: 'unknown_service' })
  })

  it('передаёт ошибку площади в результат расчёта', () => {
    expect(calculateCleaningCost('general', '300.1')).toEqual(normalizeArea('300.1'))
  })
})

describe('normalizeArea', () => {
  it.each([
    ['20', 20, 200],
    ['40.5', 40.5, 405],
    ['27,3', 27.3, 273],
    [' 27,3 ', 27.3, 273],
    ['1', 1, 10],
    ['300', 300, 3000],
    ['300,0', 300, 3000],
  ])('нормализует %j в %s м²', (input, area, areaTenths) => {
    expect(normalizeArea(input)).toEqual({ ok: true, area, areaTenths })
  })

  it.each([
    ['', 'area_required'],
    ['   ', 'area_required'],
    ['0', 'area_too_small'],
    ['-5', 'area_too_small'],
    ['0,9', 'area_too_small'],
    ['301', 'area_too_large'],
    ['300.1', 'area_too_large'],
    ['300,01', 'area_too_large'],
    ['40.55', 'area_precision'],
    ['27,30', 'area_precision'],
    ['1.00', 'area_precision'],
    ['abc', 'area_format'],
    ['40 м²', 'area_format'],
    ['NaN', 'area_format'],
    ['Infinity', 'area_format'],
    ['1e2', 'area_format'],
    ['0x10', 'area_format'],
    ['+40', 'area_format'],
    ['40.', 'area_format'],
    ['.5', 'area_format'],
    ['4 0', 'area_format'],
    ['40,5.0', 'area_format'],
  ])('отклоняет %j с кодом %s', (input, code) => {
    expect(normalizeArea(input)).toMatchObject({ ok: false, code, message: expect.any(String) })
  })

  it('предлагает обратиться к менеджеру для площади больше 300 м²', () => {
    expect(normalizeArea('301')).toMatchObject({ message: expect.stringContaining('обратитесь к менеджеру') })
  })
})
