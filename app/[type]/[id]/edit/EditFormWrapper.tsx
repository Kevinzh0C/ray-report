'use client'
import ReportForm from '@/components/ReportForm'
import type { Report, ReportType, Attachment } from '@/lib/types'

export default function EditFormWrapper({ type, report }: { type: ReportType; report: Report }) {
  async function handleSubmit(data: { date: string; content: string; attachments: Attachment[] }) {
    await fetch(`/api/reports/${report.id}?type=${type}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...data }),
    })
  }
  return <ReportForm type={type} initial={report} onSubmit={handleSubmit} />
}
