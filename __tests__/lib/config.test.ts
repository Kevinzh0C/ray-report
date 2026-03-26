import { TYPE_CONFIG, isValidType } from '@/lib/config'

test('TYPE_CONFIG has all three report types', () => {
  expect(TYPE_CONFIG.daily.name).toBe('日报')
  expect(TYPE_CONFIG.weekly.name).toBe('周报')
  expect(TYPE_CONFIG.monthly.name).toBe('月报')
})

test('isValidType returns true for valid types', () => {
  expect(isValidType('daily')).toBe(true)
  expect(isValidType('weekly')).toBe(true)
  expect(isValidType('monthly')).toBe(true)
})

test('isValidType returns false for invalid types', () => {
  expect(isValidType('invalid')).toBe(false)
  expect(isValidType('')).toBe(false)
})
