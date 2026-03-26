import { render, screen } from '@testing-library/react'
import ReportListItem from '@/components/ReportListItem'
import type { ReportIndex } from '@/lib/types'

const item: ReportIndex = {
  id: 'test-1',
  date: '2026-03-26',
  title: '今日工作完成',
  hasAttachment: true,
  updatedAt: '2026-03-26T10:00:00Z',
}

test('renders date and title', () => {
  render(<ReportListItem item={item} type="daily" />)
  expect(screen.getByText('2026-03-26')).toBeInTheDocument()
  expect(screen.getByText('今日工作完成')).toBeInTheDocument()
})

test('shows attachment badge when hasAttachment is true', () => {
  render(<ReportListItem item={item} type="daily" />)
  expect(screen.getByText(/附件/)).toBeInTheDocument()
})
