import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { attachmentKey } from '@/lib/blob'

const MAX_SIZE = 50 * 1024 * 1024 // 50MB

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file)
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  if (file.size > MAX_SIZE)
    return NextResponse.json(
      { error: 'File too large (max 50MB)' },
      { status: 413 }
    )

  const key = attachmentKey(file.name)
  const blob = await put(key, file, {
    access: 'public',
    addRandomSuffix: false,
  })
  return NextResponse.json(
    { name: file.name, url: blob.url, size: file.size },
    { status: 201 }
  )
}
