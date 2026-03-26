import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isValidType, TYPE_CONFIG } from '@/lib/config'
import { getReport } from '@/lib/blob'
import EditFormWrapper from './EditFormWrapper'
import type { ReportType } from '@/lib/types'

export default async function EditPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type: typeParam, id } = await params
  if (!isValidType(typeParam)) notFound()
  const type = typeParam as ReportType
  const report = await getReport(type, id)
  if (!report) notFound()
  const cfg = TYPE_CONFIG[type]

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px', height: 52,
        display: 'flex', alignItems: 'center',
        position: 'sticky', top: 0,
        background: 'rgba(11,17,32,.92)', backdropFilter: 'blur(12px)', zIndex: 10,
      }}>
        <Link href={`/${type}/${report.id}`} style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>&#8249; 返回</Link>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 700, color: cfg.color }}>
          编辑{cfg.name}
        </div>
        <div style={{ width: 60 }} />
      </header>
      <div style={{ padding: '24px 28px 80px', maxWidth: 560, margin: '0 auto' }}>
        <EditFormWrapper type={type} report={report} />
      </div>
    </div>
  )
}
