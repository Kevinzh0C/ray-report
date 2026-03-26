import SectionCard from '@/components/SectionCard'
import { getIndex } from '@/lib/blob'
import type { ReportType } from '@/lib/types'

const TYPES: ReportType[] = ['daily', 'weekly', 'monthly']

export default async function HomePage() {
  const counts = await Promise.all(
    TYPES.map(type => getIndex(type).then(idx => idx.length))
  )
  const total = counts.reduce((a, b) => a + b, 0)
  const today = new Date().toISOString().split('T')[0]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '0 40px',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        background: 'rgba(11,17,32,.92)',
        backdropFilter: 'blur(12px)',
        zIndex: 10,
      }}>
        <div style={{ fontSize: 15, fontWeight: 700 }}>
          <span style={{ color: 'var(--purple)' }}>ray</span>的报告
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-3)', letterSpacing: .5 }}>{today}</div>
      </header>

      <main style={{ flex: 1, padding: '64px 40px 80px', maxWidth: 640, margin: '0 auto', width: '100%' }}>
        <div style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: 10 }}>
          Ray's Personal Report
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -.5, marginBottom: 6 }}>我的报告</div>
        <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 48 }}>选择栏目，查看或上传报告</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {TYPES.map((type, i) => (
            <SectionCard key={type} type={type} count={counts[i]} />
          ))}
        </div>
      </main>

      <footer style={{ textAlign: 'center', padding: '28px 0 40px', fontSize: 11, color: 'var(--text-3)', letterSpacing: .5 }}>
        共 {total} 篇报告 · 最近更新 {today}
      </footer>
    </div>
  )
}
