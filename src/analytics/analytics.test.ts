import { expect, test } from 'vitest'
import { createAnalytics } from './analytics'

test('events require current permission and only names from the allowlist are counted', () => {
  let allowed = false
  const local = createAnalytics(() => allowed)
  local.track('calculator_open')
  allowed = true
  expect(local.count('calculator_open')).toBe(0)
  local.track('calculator_open')
  local.track('calculator_open')
  local.track('calculator_complete')
  local.track('calculator_complete')
  local.track('request_form_open')
  local.track('request_form_open')
  expect(local.count('calculator_complete')).toBe(1)
  expect(local.count('request_form_open')).toBe(1)
  // @ts-expect-error Reject extra arguments at runtime too.
  local.track('request_success', { value: 1 })
  // @ts-expect-error Unknown goal.
  expect(local.track('phone_click')).toBe(false)
  expect(local.count('request_success')).toBe(0)
  allowed = false
  local.track('request_success')
  allowed = true
  expect(local.count('request_success')).toBe(0)
  expect(local.count('calculator_open')).toBe(1)
})
