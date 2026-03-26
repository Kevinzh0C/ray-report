'use client'
import ReportForm from '@/components/ReportForm'
import type { ReportType, Attachment } from '@/lib/types'

export default function ReportFormWrapper({ type }: { type: ReportType }) {
  async function handleSubmit(data: { date: string; content: string; attachments: Attachment[] }) {
    await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...data }),
    })
  }
  return <ReportForm type={type} onSubmit={handleSubmit} />
}
