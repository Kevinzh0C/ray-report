import { NextRequest, NextResponse } from 'next/server'
import { isValidType } from '@/lib/config'
import { getIndex, saveReport, updateIndex } from '@/lib/blob'
import type { Report } from '@/lib/types'

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get('type')
  if (!type || !isValidType(type)) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  }
  const index = await getIndex(type)
  return NextResponse.json(index)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { type, date, content, attachments = [] } = body

  if (!isValidType(type)) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  }
  if (!date || !content?.trim()) {
    return NextResponse.json(
      { error: 'date and content are required' },
      { status: 400 }
    )
  }

  const now = new Date().toISOString()
  const id = `${date}-${Date.now()}`
  const report: Report = {
    id,
    type,
    date,
    content,
    attachments,
    createdAt: now,
    updatedAt: now,
  }

  await saveReport(report)
  await updateIndex(type, report)
  return NextResponse.json(report, { status: 201 })
}
