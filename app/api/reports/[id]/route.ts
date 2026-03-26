import { NextRequest, NextResponse } from 'next/server'
import { isValidType } from '@/lib/config'
import {
  getReport,
  saveReport,
  updateIndex,
  deleteReport,
  removeFromIndex,
} from '@/lib/blob'
import type { ReportType } from '@/lib/types'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const type = req.nextUrl.searchParams.get('type') as ReportType
  if (!isValidType(type))
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  const report = await getReport(type, id)
  if (!report)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(report)
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const { type, date, content, attachments } = body
  if (!isValidType(type))
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })

  const existing = await getReport(type, id)
  if (!existing)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updated = {
    ...existing,
    date: date ?? existing.date,
    content: content ?? existing.content,
    attachments: attachments ?? existing.attachments,
    updatedAt: new Date().toISOString(),
  }
  await saveReport(updated)
  await updateIndex(type, updated)
  return NextResponse.json(updated)
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const type = req.nextUrl.searchParams.get('type') as ReportType
  if (!isValidType(type))
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  await deleteReport(type, id)
  await removeFromIndex(type, id)
  return NextResponse.json({ ok: true })
}
