import { put, head, list, del } from '@vercel/blob'
import type { Report, ReportIndex, ReportType } from './types'

/* ── 路径 helpers ── */
export function reportKey(type: ReportType, id: string) {
  return `reports/${type}/${id}.json`
}
export function indexKey(type: ReportType) {
  return `reports/${type}/index.json`
}
export function attachmentKey(filename: string) {
  return `attachments/${Date.now()}-${filename}`
}
export function titleFromContent(content: string): string {
  if (!content.trim()) return '（无内容）'
  const first = content.trim().replace(/\n/g, ' ').slice(0, 50)
  return content.trim().length > 50 ? first + '...' : first
}

/* ── CRUD ── */
export async function saveReport(report: Report): Promise<void> {
  await put(reportKey(report.type, report.id), JSON.stringify(report), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
  })
}

export async function getReport(type: ReportType, id: string): Promise<Report | null> {
  try {
    const { url } = await head(reportKey(type, id))
    const res = await fetch(url)
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export async function deleteReport(type: ReportType, id: string): Promise<void> {
  const key = reportKey(type, id)
  const results = await list({ prefix: key })
  if (results.blobs.length > 0) await del(results.blobs[0].url)
}

/* ── 索引 ── */
export async function getIndex(type: ReportType): Promise<ReportIndex[]> {
  try {
    const results = await list({ prefix: indexKey(type) })
    if (results.blobs.length === 0) return []
    const res = await fetch(results.blobs[0].url)
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

export async function updateIndex(type: ReportType, report: Report): Promise<void> {
  const current = await getIndex(type)
  const entry: ReportIndex = {
    id: report.id,
    date: report.date,
    title: titleFromContent(report.content),
    hasAttachment: report.attachments.length > 0,
    updatedAt: report.updatedAt,
  }
  const filtered = current.filter(r => r.id !== report.id)
  const updated = [entry, ...filtered].sort((a, b) => b.date.localeCompare(a.date))
  await put(indexKey(type), JSON.stringify(updated), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
  })
}

export async function removeFromIndex(type: ReportType, id: string): Promise<void> {
  const current = await getIndex(type)
  const updated = current.filter(r => r.id !== id)
  await put(indexKey(type), JSON.stringify(updated), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
  })
}
