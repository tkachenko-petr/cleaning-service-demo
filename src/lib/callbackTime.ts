export const callbackTimeOptions = [
  { value: null, label: 'Не выбрано' },
  { value: 'any_working_time', label: 'Любое рабочее время' },
  { value: '09_12', label: '09:00–12:00' },
  { value: '12_15', label: '12:00–15:00' },
  { value: '15_19', label: '15:00–19:00' },
] as const

export type CallbackTime = (typeof callbackTimeOptions)[number]['value']

export function isCallbackTime(value: unknown): value is CallbackTime {
  return callbackTimeOptions.some(option => option.value === value)
}
