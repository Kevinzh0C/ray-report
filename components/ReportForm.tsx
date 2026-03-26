'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import FileUpload from './FileUpload'
import { TYPE_CONFIG } from '@/lib/config'
import type { Report, ReportType, Attachment } from '@/lib/types'

interface Props {
  type: ReportType
  initial?: Partial<Report>
  onSubmit: (data: { date: string; content: string; attachments: Attachment[] }) => Promise<void>
}

export default function ReportForm({ type, initial, onSubmit }: Props) {
  const cfg = TYPE_CONFIG[type]
  const router = useRouter()
  const today = new Date().toISOString().split('T')[0]
  const [date, setDate] = useState(initial?.date ?? today)
  const [content, setContent] = useState(initial?.content ?? '')
  const [attachments, setAttachments] = useState<Attachment[]>(initial?.attachments ?? [])
  const [saving, setSaving] = useState(false)

  async function handleSubmit() {
    if (!content.trim()) return
    setSaving(true)
    try {
      await onSubmit({ date, content, attachments })
      router.push(`/${type}`)
    } finally {
      setSaving(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '11px 14px', color: 'var(--text-1)', fontSize: 14,
    fontFamily: 'inherit', outline: 'none',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <label htmlFor="date" style={{ fontSize: 10.5, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-3)', fontWeight: 600, display: 'block', marginBottom: 8 }}>
          日期
        </label>
        <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} style={inputStyle} />
      </div>

      <div>
        <label htmlFor="content" style={{ fontSize: 10.5, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-3)', fontWeight: 600, display: 'block', marginBottom: 8 }}>
          内容
        </label>
        <textarea
          id="content"
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder={`在这里记录${cfg.name}内容...`}
          style={{ ...inputStyle, minHeight: 140, resize: 'vertical', lineHeight: 1.7 }}
        />
      </div>

      <div>
        <div style={{ fontSize: 10.5, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-3)', fontWeight: 600, marginBottom: 8 }}>
          上传附件 <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>(可选)</span>
        </div>
        <FileUpload value={attachments} onChange={setAttachments} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!content.trim() || saving}
        style={{
          padding: 13, borderRadius: 8, fontSize: 14, fontWeight: 700, fontFamily: 'inherit',
          cursor: content.trim() && !saving ? 'pointer' : 'not-allowed',
          border: 'none', background: cfg.color, color: '#fff', opacity: content.trim() && !saving ? 1 : .4,
          transition: 'opacity .15s',
        }}
      >
        {saving ? '保存中...' : '保存报告'}
      </button>
    </div>
  )
}
