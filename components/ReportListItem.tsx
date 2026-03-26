import Link from 'next/link'
import { TYPE_CONFIG } from '@/lib/config'
import type { ReportIndex, ReportType } from '@/lib/types'

interface Props {
  item: ReportIndex
  type: ReportType
}

export default function ReportListItem({ item, type }: Props) {
  const cfg = TYPE_CONFIG[type]
  return (
    <Link
      href={`/${type}/${item.id}`}
      style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '14px 18px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        textDecoration: 'none', color: 'inherit',
        transition: 'background .15s, border-color .15s',
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 600, color: cfg.color, minWidth: 80, fontVariantNumeric: 'tabular-nums' }}>
        {item.date}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text-1)', marginBottom: 4 }}>
          {item.title}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{ fontSize: 10.5, color: 'var(--text-3)', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 3, padding: '1px 6px' }}>
            📝 文字
          </span>
          {item.hasAttachment && (
            <span style={{ fontSize: 10.5, color: 'var(--text-3)', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 3, padding: '1px 6px' }}>
              📎 附件
            </span>
          )}
        </div>
      </div>
      <div style={{ fontSize: 12, color: 'var(--border-2)' }}>›</div>
    </Link>
  )
}
