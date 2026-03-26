'use client'
import { useState } from 'react'
import type { Attachment } from '@/lib/types'

interface Props {
  value: Attachment[]
  onChange: (files: Attachment[]) => void
}

export default function FileUpload({ value, onChange }: Props) {
  const [uploading, setUploading] = useState(false)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: form })
      if (!res.ok) throw new Error('上传失败')
      const att: Attachment = await res.json()
      onChange([...value, att])
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function remove(url: string) {
    onChange(value.filter(a => a.url !== url))
  }

  return (
    <div>
      <label style={{
        display: 'block', border: '1.5px dashed var(--border-2)', borderRadius: 10,
        padding: '28px', textAlign: 'center', cursor: uploading ? 'wait' : 'pointer',
        transition: 'border-color .15s',
      }}>
        <input type="file" style={{ display: 'none' }} onChange={handleFile} disabled={uploading} />
        <div style={{ fontSize: 24, marginBottom: 8 }}>📎</div>
        <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 4 }}>
          {uploading ? '上传中...' : '点击或拖拽文件到此处上传'}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
          支持 PDF、Word、Excel、图片，最大 50MB
        </div>
      </label>
      {value.map(att => (
        <div key={att.url} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '10px 14px', marginTop: 10,
        }}>
          <span style={{ fontSize: 18 }}>📄</span>
          <span style={{ flex: 1, fontSize: 13, color: 'var(--text-2)' }}>{att.name}</span>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>
            {att.size > 1024 * 1024 ? `${(att.size / 1024 / 1024).toFixed(1)} MB` : `${Math.round(att.size / 1024)} KB`}
          </span>
          <span style={{ fontSize: 14, color: 'var(--text-3)', cursor: 'pointer' }} onClick={() => remove(att.url)}>✕</span>
        </div>
      ))}
    </div>
  )
}
