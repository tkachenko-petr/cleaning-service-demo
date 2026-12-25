import { describe, expect, it } from 'vitest'
import { normalizeName, normalizePhone, validateName, validatePhone, validateRequestContacts } from './requestValidation'

describe('имя в заявке', () => {
  it.each([
    ['Анна', 'Анна'],
    ['Alexander', 'Alexander'],
    ['Анна-Мария', 'Анна-Мария'],
    ['О’Коннор', 'О’Коннор'],
    ["O'Connor", "O'Connor"],
    ['Иван Петров', 'Иван Петров'],
    ['  аННа  Петрова  ', 'аННа  Петрова'],
    ['李', '李'],
    ['И'.repeat(60), 'И'.repeat(60)],
    ['A\u0301na', 'A\u0301na'],
    ['𐐀'.repeat(60), '𐐀'.repeat(60)],
  ])('принимает и нормализует %j', (input, value) => {
    expect(validateName(input)).toEqual({ ok: true, value })
  })

  it('удаляет только внешние пробелы, сохраняя внутренние пробелы и регистр', () => {
    expect(normalizeName('\u00a0  аННа  Мария  \u00a0')).toBe('аННа  Мария')
  })

  it.each([
    ['', 'name_required'],
    ['   ', 'name_required'],
    ['Я'.repeat(61), 'name_length'],
    ['12345', 'name_format'],
    ['Иван123', 'name_format'],
    ['Анна!', 'name_format'],
    ['Анна_Мария', 'name_format'],
    ['Анна\n', 'name_format'],
    ['\tАнна', 'name_format'],
    ['Анна\u0000', 'name_format'],
    ['Анна\u200bМария', 'name_format'],
    ['- ’', 'name_no_letters'],
    [123, 'name_type'],
  ])('отклоняет %j с кодом %s', (input, code) => {
    expect(validateName(input)).toMatchObject({ ok: false, error: { code, message: expect.any(String) } })
  })
})

describe('телефон в заявке', () => {
  // Synthetic phone strings are used for format checks only.
  const normalized = '+70001234567'

  it.each([
    ['+7 000 123-45-67', '70001234567'],
    ['80001234567', '80001234567'],
    ['+7 (000) 123-45-67', '70001234567'],
    ['70001234567', '70001234567'],
    ['  8 (000) 123-45-67  ', '80001234567'],
    ['+7\u00a0(000)\u00a0123-45-67', '70001234567'],
  ])('проверяет и нормализует %j', (input, digits) => {
    expect(validatePhone(input)).toEqual({ ok: true, value: digits })
    expect(normalizePhone(input)).toEqual({ ok: true, value: normalized })
  })

  it.each([
    ['', 'phone_required'],
    ['  ', 'phone_required'],
    ['7000123456', 'phone_length'],
    ['700012345678', 'phone_length'],
    ['+7 000 123-45-АБ', 'phone_format'],
    ['+7 000 123.45.67', 'phone_format'],
    ['+7 000 123-45-67\n', 'phone_format'],
    ['+7 000\t123-45-67', 'phone_format'],
    ['60001234567', 'phone_prefix'],
    ['+1 000 123-45-67', 'phone_plus'],
    ['+80001234567', 'phone_plus'],
    ['7+0001234567', 'phone_plus'],
    ['+7+0001234567', 'phone_plus'],
    ['+ 7 000 123-45-67', 'phone_plus'],
    [70001234567, 'phone_type'],
    [null, 'phone_type'],
  ])('отклоняет %j с кодом %s без нормализации', (input, code) => {
    const expected = { ok: false, error: { code, message: expect.any(String) } }
    expect(validatePhone(input)).toEqual(expected)
    expect(normalizePhone(input)).toEqual(expected)
  })
})

describe('контакты заявки', () => {
  it('возвращает нормализованные контакты при успешной проверке обоих полей', () => {
    expect(validateRequestContacts({ name: '  Анна-Мария  ', phone: '8 (000) 123-45-67' })).toEqual({
      ok: true, data: { name: 'Анна-Мария', phone: '+70001234567' },
    })
  })

  it('возвращает только ошибку имени, когда телефон корректен', () => {
    expect(validateRequestContacts({ name: 'Анна1', phone: '80001234567' })).toEqual({
      ok: false, errors: { name: { code: 'name_format', message: expect.any(String) } },
    })
  })

  it('возвращает только ошибку телефона, когда имя корректно', () => {
    expect(validateRequestContacts({ name: 'Анна', phone: '8000123456' })).toEqual({
      ok: false, errors: { phone: { code: 'phone_length', message: expect.any(String) } },
    })
  })

  it('возвращает обе ошибки одновременно и не возвращает частичные данные', () => {
    expect(validateRequestContacts({ name: '', phone: '+80001234567' })).toEqual({
      ok: false,
      errors: {
        name: { code: 'name_required', message: expect.any(String) },
        phone: { code: 'phone_plus', message: expect.any(String) },
      },
    })
  })
})
