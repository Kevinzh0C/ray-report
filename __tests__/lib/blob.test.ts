jest.mock('@vercel/blob', () => ({
  put: jest.fn(),
  head: jest.fn(),
  list: jest.fn(),
  del: jest.fn(),
}))

import { reportKey, indexKey, titleFromContent } from '@/lib/blob'

test('reportKey returns correct blob path', () => {
  expect(reportKey('daily', 'abc123')).toBe('reports/daily/abc123.json')
})

test('indexKey returns correct blob path', () => {
  expect(indexKey('weekly')).toBe('reports/weekly/index.json')
})

test('titleFromContent returns first 50 chars', () => {
  expect(titleFromContent('Hello world')).toBe('Hello world')
  const long = 'A'.repeat(60)
  expect(titleFromContent(long)).toBe('A'.repeat(50) + '...')
})

test('titleFromContent handles empty content', () => {
  expect(titleFromContent('')).toBe('（无内容）')
})
