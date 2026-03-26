import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isValidType, TYPE_CONFIG } from '@/lib/config'
import { getReport } from '@/lib/blob'
import DeleteButton from './DeleteButton'
import type { ReportType } from '@/lib/types'

export default async function DetailPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type: typeParam, id } = await params
  if (!isValidType(typeParam)) notFound()
  const type = typeParam as ReportType
  const report = await getReport(type, id)
  if (!report) notFound()
  const cfg = TYPE_CONFIG[type]

  const days = ['日','一','二','三','四','五','六']
  const d = new Date(report.date)
  const weekday = '周' + days[d.getDay()]

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px', height: 52,
        display: 'flex', alignItems: 'center',
        position: 'sticky', top: 0,
        background: 'rgba(11,17,32,.92)', backdropFilter: 'blur(12px)', zIndex: 10,
      }}>
        <Link href={`/${type}`} style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>‹ 返回</Link>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 700, color: cfg.color }}>
          {cfg.name}详情
        </div>
        <Link href={`/${type}/${report.id}/edit`} style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>编辑</Link>
      </header>

      <div style={{ padding: '28px 28px 80px', maxWidth: 600, margin: '0 auto' }}>
        {/* 日期 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, background: cfg.bgColor, color: cfg.color }}>
            {report.date}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{weekday}</div>
        </div>

        {/* 内容 */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
          padding: '20px 22px', fontSize: 14, color: 'var(--text-2)', lineHeight: 1.85,
          marginBottom: 16, minHeight: 120, whiteSpace: 'pre-wrap',
        }}>
          {report.content}
        </div>

        {/* 附件 */}
        {report.attachments.map(att => (
          <div key={att.url} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
            padding: '14px 18px', marginBottom: 16,
          }}>
            <span style={{ fontSize: 22 }}>📄</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{att.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                {att.size > 1024 * 1024 ? `${(att.size / 1024 / 1024).toFixed(1)} MB` : `${Math.round(att.size / 1024)} KB`}
              </div>
            </div>
            <a href={att.url} download={att.name} style={{
              fontSize: 12, padding: '6px 12px', borderRadius: 6,
              background: cfg.bgColor, color: cfg.color, textDecoration: 'none', fontWeight: 500,
            }}>
              下载
            </a>
          </div>
        ))}

        {/* 操作 */}
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href={`/${type}/${report.id}/edit`} style={{
            flex: 1, padding: 11, borderRadius: 8, fontSize: 13, fontWeight: 600,
            border: '1px solid var(--border-2)', background: 'var(--surface)', color: 'var(--text-2)',
            textDecoration: 'none', textAlign: 'center', display: 'block',
          }}>
            编辑
          </Link>
          <DeleteButton type={type} id={report.id} />
        </div>
      </div>
    </div>
  )
}
