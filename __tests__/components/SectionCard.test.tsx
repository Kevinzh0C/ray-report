import { render, screen } from '@testing-library/react'
import SectionCard from '@/components/SectionCard'

const props = {
  type: 'daily' as const,
  count: 3,
}

test('renders section name', () => {
  render(<SectionCard {...props} />)
  expect(screen.getByText('日报')).toBeInTheDocument()
})

test('renders report count', () => {
  render(<SectionCard {...props} />)
  expect(screen.getByText('3')).toBeInTheDocument()
})

test('renders link to correct path', () => {
  render(<SectionCard {...props} />)
  expect(screen.getByRole('link')).toHaveAttribute('href', '/daily')
})
