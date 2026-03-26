import Link from 'next/link'
import { TYPE_CONFIG } from '@/lib/config'
import type { ReportType } from '@/lib/types'

interface Props {
  type: ReportType
  count: number
}

export default function SectionCard({ type, count }: Props) {
  const cfg = TYPE_CONFIG[type]
  return (
    <Link
      href={`/${type}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '22px',
        padding: '26px 28px',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        textDecoration: 'none',
        color: 'inherit',
        transition: 'border-color .2s, transform .15s',
      }}
      className={`section-card section-card-${type}`}
    >
      <div style={{
        width: 52, height: 52,
        borderRadius: 13,
        background: cfg.bgColor,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 24, flexShrink: 0,
      }}>
        {cfg.icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: cfg.color, marginBottom: 4 }}>
          {cfg.name}
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-2)' }}>
          {cfg.desc} · {cfg.en}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: cfg.color, lineHeight: 1 }}>{count}</div>
        <div style={{ fontSize: 10, color: 'var(--text-3)', letterSpacing: .5 }}>篇报告</div>
        <div style={{ fontSize: 18, color: 'var(--border-2)' }}>›</div>
      </div>
    </Link>
  )
}
