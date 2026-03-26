'use client'
import { useRouter } from 'next/navigation'
import type { ReportType } from '@/lib/types'

export default function DeleteButton({ type, id }: { type: ReportType; id: string }) {
  const router = useRouter()
  async function handleDelete() {
    if (!confirm('确认删除这篇报告？')) return
    await fetch(`/api/reports/${id}?type=${type}`, { method: 'DELETE' })
    router.push(`/${type}`)
  }
  return (
    <button onClick={handleDelete} style={{
      padding: '11px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600,
      fontFamily: 'inherit', cursor: 'pointer', border: 'none',
      background: '#2a0d0d', color: '#f87171',
    }}>
      删除
    </button>
  )
}
