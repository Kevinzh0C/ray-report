import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isValidType, TYPE_CONFIG } from '@/lib/config'
import { getIndex } from '@/lib/blob'
import ReportListItem from '@/components/ReportListItem'
import type { ReportType } from '@/lib/types'

export default async function ListPage({ params }: { params: Promise<{ type: string }> }) {
  const { type: typeParam } = await params
  if (!isValidType(typeParam)) notFound()
  const type = typeParam as ReportType
  const cfg = TYPE_CONFIG[type]
  const items = await getIndex(type)

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px', height: 52,
        display: 'flex', alignItems: 'center',
        position: 'sticky', top: 0,
        background: 'rgba(11,17,32,.92)', backdropFilter: 'blur(12px)', zIndex: 10,
      }}>
        <Link href="/" style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>‹ 返回</Link>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 700, color: cfg.color }}>
          {cfg.name}
        </div>
        <Link
          href={`/${type}/new`}
          style={{
            fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 6,
            background: cfg.bgColor, color: cfg.color, textDecoration: 'none',
          }}
        >
          + 新建
        </Link>
      </header>

      <div style={{ padding: '24px 28px 80px', maxWidth: 600, margin: '0 auto' }}>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-3)', fontSize: 13, lineHeight: 2 }}>
            还没有{cfg.name}<br />点击右上角「+ 新建」开始记录
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {items.map(item => (
              <ReportListItem key={item.id} item={item} type={type} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
