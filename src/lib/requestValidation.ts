const MAX_NAME_LENGTH = 60
const PHONE_DIGIT_COUNT = 11

type NameErrorCode = 'name_type' | 'name_required' | 'name_length' | 'name_format' | 'name_no_letters'
type PhoneErrorCode = 'phone_type' | 'phone_required' | 'phone_format' | 'phone_plus' | 'phone_length' | 'phone_prefix'

type FieldError<Code extends string> = { code: Code; message: string }
type FieldResult<Code extends string> = { ok: true; value: string } | { ok: false; error: FieldError<Code> }

export type RequestContactsInput = { name: unknown; phone: unknown }
export type RequestContacts = { name: string; phone: string }
export type RequestContactsResult =
  | { ok: true; data: RequestContacts }
  | { ok: false; errors: { name?: FieldError<NameErrorCode>; phone?: FieldError<PhoneErrorCode> } }

function failure<Code extends string>(code: Code, message: string): { ok: false; error: FieldError<Code> } {
  return { ok: false, error: { code, message } }
}

export function normalizeName(name: string): string {
  return name.replace(/^\p{Zs}+|\p{Zs}+$/gu, '')
}

export function validateName(input: unknown): FieldResult<NameErrorCode> {
  if (typeof input !== 'string') return failure('name_type', 'Введите имя текстом.')

  const name = normalizeName(input)
  if (!name) return failure('name_required', 'Введите имя.')
  if ([...name].length > MAX_NAME_LENGTH) {
    return failure('name_length', `Имя должно содержать не более ${MAX_NAME_LENGTH} символов.`)
  }
  if (!/^(?:\p{L}\p{M}*|[\p{Zs}'’‐‑-])+$/u.test(name)) {
    return failure('name_format', 'В имени допустимы только буквы, пробелы, дефисы и апострофы.')
  }
  if (!/\p{L}/u.test(name)) return failure('name_no_letters', 'В имени должна быть хотя бы одна буква.')

  return { ok: true, value: name }
}

// A successful format check returns the digits with the original 7 or 8 prefix.
export function validatePhone(input: unknown): FieldResult<PhoneErrorCode> {
  if (typeof input !== 'string') return failure('phone_type', 'Введите номер телефона текстом.')

  const phone = input.replace(/^\p{Zs}+|\p{Zs}+$/gu, '')
  if (!phone) return failure('phone_required', 'Введите номер телефона.')
  if (/[^\d\p{Zs}()+-]/u.test(phone)) {
    return failure('phone_format', 'В номере допустимы только цифры, пробелы, скобки, дефисы и начальный плюс.')
  }
  if (phone.includes('+') && (!phone.startsWith('+7') || phone.includes('+', 1))) {
    return failure('phone_plus', 'Знак «+» допустим только один раз в начале номера перед цифрой 7.')
  }

  const digits = phone.replace(/[\p{Zs}()+-]/gu, '')
  if (digits.length !== PHONE_DIGIT_COUNT) {
    return failure('phone_length', `Номер должен содержать ровно ${PHONE_DIGIT_COUNT} цифр.`)
  }
  if (!/^[78]/.test(digits)) return failure('phone_prefix', 'Введите номер, начинающийся с +7, 7 или 8.')

  return { ok: true, value: digits }
}

export function normalizePhone(input: unknown): FieldResult<PhoneErrorCode> {
  const result = validatePhone(input)
  if (!result.ok) return result
  return { ok: true, value: `+7${result.value.slice(1)}` }
}

export function validateRequestContacts({ name, phone }: RequestContactsInput): RequestContactsResult {
  const checkedName = validateName(name)
  const checkedPhone = normalizePhone(phone)

  if (checkedName.ok && checkedPhone.ok) {
    return { ok: true, data: { name: checkedName.value, phone: checkedPhone.value } }
  }

  const errors: Extract<RequestContactsResult, { ok: false }>['errors'] = {}
  if (!checkedName.ok) errors.name = checkedName.error
  if (!checkedPhone.ok) errors.phone = checkedPhone.error
  return { ok: false, errors }
}
