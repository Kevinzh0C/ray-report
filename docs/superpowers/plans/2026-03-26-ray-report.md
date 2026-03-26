# ray的报告 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个个人报告管理网站，支持日报/周报/月报的创建、文件上传和查看，部署至 Vercel。

**Architecture:** Next.js App Router 全栈应用，报告内容和附件均存储于 Vercel Blob。前端深色极简风格，三栏目（日报紫/周报绿/月报橙）保持统一设计语言。API 路由处理 CRUD 和文件上传，数据以 JSON 形式存于 Blob，附件独立存储。

**Tech Stack:** Next.js 14 (App Router), TypeScript, Vercel Blob, Tailwind CSS, Jest + React Testing Library

---

## 文件结构

```
ray-report/
├── app/
│   ├── layout.tsx                 # 根布局，全局字体/背景
│   ├── globals.css                # CSS 变量、全局样式
│   ├── page.tsx                   # 主页（三栏目卡片）
│   ├── [type]/
│   │   ├── page.tsx               # 列表页（daily/weekly/monthly）
│   │   ├── new/page.tsx           # 新建报告页
│   │   └── [id]/
│   │       ├── page.tsx           # 报告详情页
│   │       └── edit/page.tsx      # 编辑报告页
│   └── api/
│       ├── reports/route.ts       # GET 列表 / POST 新建
│       ├── reports/[id]/route.ts  # GET 详情 / PUT 更新 / DELETE 删除
│       └── upload/route.ts        # POST 上传附件
├── components/
│   ├── SectionCard.tsx            # 主页栏目卡片
│   ├── ReportListItem.tsx         # 列表页每条报告
│   ├── ReportForm.tsx             # 新建/编辑表单
│   └── FileUpload.tsx             # 文件上传组件
├── lib/
│   ├── types.ts                   # TypeScript 类型定义
│   ├── config.ts                  # 栏目配置（颜色、图标、路径）
│   └── blob.ts                    # Vercel Blob 工具函数
├── __tests__/
│   ├── lib/blob.test.ts
│   ├── components/SectionCard.test.tsx
│   ├── components/ReportForm.test.tsx
│   └── api/reports.test.ts
├── next.config.js
├── tailwind.config.ts
├── jest.config.js
└── jest.setup.ts
```

---

## Task 1: 项目初始化

**Files:**
- Create: `package.json`, `next.config.js`, `tailwind.config.ts`, `tsconfig.json`
- Create: `jest.config.js`, `jest.setup.ts`
- Create: `app/globals.css`, `app/layout.tsx`

- [ ] **Step 1: 初始化 Next.js 项目**

```bash
cd ~/ray-report
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --app \
  --no-src-dir \
  --import-alias "@/*" \
  --yes
```

- [ ] **Step 2: 安装依赖**

```bash
npm install @vercel/blob
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event ts-jest
```

- [ ] **Step 3: 配置 Jest**

创建 `jest.config.js`：
```js
const nextJest = require('next/jest')
const createJestConfig = nextJest({ dir: './' })
module.exports = createJestConfig({
  setupFilesAfterFramework: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
})
```

创建 `jest.setup.ts`：
```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 4: 写 globals.css（CSS 变量 + 重置）**

```css
/* app/globals.css */
:root {
  --bg:        #0b1120;
  --surface:   #111827;
  --surface-2: #161f30;
  --border:    #1f2d3d;
  --border-2:  #243447;
  --text-1:    #f0f4f8;
  --text-2:    #8898aa;
  --text-3:    #4a5568;
  --purple:    #818cf8;
  --purple-bg: #1a1b3a;
  --green:     #34d399;
  --green-bg:  #0d2318;
  --orange:    #fb923c;
  --orange-bg: #2a1500;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--text-1);
  font-family: 'PingFang SC','Hiragino Sans GB',-apple-system,'Helvetica Neue',sans-serif;
  -webkit-font-smoothing: antialiased;
}
```

- [ ] **Step 5: 写根布局**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ray的报告',
  description: '个人日报、周报、月报管理',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}
```

- [ ] **Step 6: 验证项目启动**

```bash
npm run dev
```
预期：浏览器打开 http://localhost:3000 无报错。

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: init Next.js project with Tailwind, Vercel Blob, Jest"
```

---

## Task 2: 类型定义与栏目配置

**Files:**
- Create: `lib/types.ts`
- Create: `lib/config.ts`

- [ ] **Step 1: 写测试**

```ts
// __tests__/lib/config.test.ts
import { TYPE_CONFIG, isValidType } from '@/lib/config'

test('TYPE_CONFIG has all three report types', () => {
  expect(TYPE_CONFIG.daily.name).toBe('日报')
  expect(TYPE_CONFIG.weekly.name).toBe('周报')
  expect(TYPE_CONFIG.monthly.name).toBe('月报')
})

test('isValidType returns true for valid types', () => {
  expect(isValidType('daily')).toBe(true)
  expect(isValidType('weekly')).toBe(true)
  expect(isValidType('monthly')).toBe(true)
})

test('isValidType returns false for invalid types', () => {
  expect(isValidType('invalid')).toBe(false)
  expect(isValidType('')).toBe(false)
})
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npx jest __tests__/lib/config.test.ts
```
预期：FAIL — "Cannot find module '@/lib/config'"

- [ ] **Step 3: 写类型定义**

```ts
// lib/types.ts
export type ReportType = 'daily' | 'weekly' | 'monthly'

export interface Attachment {
  name: string
  url:  string
  size: number   // bytes
}

export interface Report {
  id:          string
  type:        ReportType
  date:        string       // 'YYYY-MM-DD'
  content:     string
  attachments: Attachment[]
  createdAt:   string       // ISO 8601
  updatedAt:   string       // ISO 8601
}

export interface ReportIndex {
  id:    string
  date:  string
  title: string            // content 前 50 字
  hasAttachment: boolean
  updatedAt: string
}
```

- [ ] **Step 4: 写栏目配置**

```ts
// lib/config.ts
import type { ReportType } from './types'

export const TYPE_CONFIG = {
  daily: {
    name:    '日报',
    en:      'Daily Report',
    icon:    '📅',
    color:   'var(--purple)',
    bgColor: 'var(--purple-bg)',
    desc:    '每日工作记录',
  },
  weekly: {
    name:    '周报',
    en:      'Weekly Report',
    icon:    '📊',
    color:   'var(--green)',
    bgColor: 'var(--green-bg)',
    desc:    '每周工作总结',
  },
  monthly: {
    name:    '月报',
    en:      'Monthly Report',
    icon:    '📈',
    color:   'var(--orange)',
    bgColor: 'var(--orange-bg)',
    desc:    '每月复盘总结',
  },
} as const satisfies Record<ReportType, object>

export function isValidType(type: string): type is ReportType {
  return ['daily', 'weekly', 'monthly'].includes(type)
}
```

- [ ] **Step 5: 运行测试，确认通过**

```bash
npx jest __tests__/lib/config.test.ts
```
预期：PASS (3 tests)

- [ ] **Step 6: Commit**

```bash
git add lib/types.ts lib/config.ts __tests__/lib/config.test.ts
git commit -m "feat: add Report types and type config"
```

---

## Task 3: Vercel Blob 工具函数

**Files:**
- Create: `lib/blob.ts`
- Create: `__tests__/lib/blob.test.ts`

- [ ] **Step 1: 写测试**

```ts
// __tests__/lib/blob.test.ts
import { reportKey, indexKey, titleFromContent } from '@/lib/blob'

test('reportKey returns correct blob path', () => {
  expect(reportKey('daily', 'abc123')).toBe('reports/daily/abc123.json')
})

test('indexKey returns correct blob path', () => {
  expect(indexKey('weekly')).toBe('reports/weekly/index.json')
})

test('titleFromContent returns first 50 chars', () => {
  expect(titleFromContent('Hello world')).toBe('Hello world')
  const long = 'A'.repeat(60)
  expect(titleFromContent(long)).toBe('A'.repeat(50) + '...')
})

test('titleFromContent handles empty content', () => {
  expect(titleFromContent('')).toBe('（无内容）')
})
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npx jest __tests__/lib/blob.test.ts
```
预期：FAIL — "Cannot find module '@/lib/blob'"

- [ ] **Step 3: 实现 blob.ts**

```ts
// lib/blob.ts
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
```

- [ ] **Step 4: 运行测试，确认通过**

```bash
npx jest __tests__/lib/blob.test.ts
```
预期：PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/blob.ts __tests__/lib/blob.test.ts
git commit -m "feat: add Vercel Blob helpers with index management"
```

---

## Task 4: API 路由

**Files:**
- Create: `app/api/reports/route.ts`
- Create: `app/api/reports/[id]/route.ts`
- Create: `app/api/upload/route.ts`

- [ ] **Step 1: 配置环境变量**

创建 `.env.local`（本地开发用，不提交 git）：
```
BLOB_READ_WRITE_TOKEN=your_vercel_blob_token_here
```

在 `.gitignore` 中确认有 `.env.local`（create-next-app 默认已包含）。

- [ ] **Step 2: 写报告列表/创建 API**

```ts
// app/api/reports/route.ts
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
    return NextResponse.json({ error: 'date and content are required' }, { status: 400 })
  }

  const now = new Date().toISOString()
  const id = `${date}-${Date.now()}`
  const report: Report = { id, type, date, content, attachments, createdAt: now, updatedAt: now }

  await saveReport(report)
  await updateIndex(type, report)
  return NextResponse.json(report, { status: 201 })
}
```

- [ ] **Step 3: 写报告详情/更新/删除 API**

```ts
// app/api/reports/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { isValidType } from '@/lib/config'
import { getReport, saveReport, updateIndex, deleteReport, removeFromIndex } from '@/lib/blob'
import type { ReportType } from '@/lib/types'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const type = req.nextUrl.searchParams.get('type') as ReportType
  if (!isValidType(type)) return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  const report = await getReport(type, params.id)
  if (!report) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(report)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const { type, date, content, attachments } = body
  if (!isValidType(type)) return NextResponse.json({ error: 'Invalid type' }, { status: 400 })

  const existing = await getReport(type, params.id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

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

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const type = req.nextUrl.searchParams.get('type') as ReportType
  if (!isValidType(type)) return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  await deleteReport(type, params.id)
  await removeFromIndex(type, params.id)
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 4: 写文件上传 API**

```ts
// app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { attachmentKey } from '@/lib/blob'

const MAX_SIZE = 50 * 1024 * 1024 // 50MB

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  if (file.size > MAX_SIZE) return NextResponse.json({ error: 'File too large (max 50MB)' }, { status: 413 })

  const key = attachmentKey(file.name)
  const blob = await put(key, file, { access: 'public', addRandomSuffix: false })
  return NextResponse.json({ name: file.name, url: blob.url, size: file.size }, { status: 201 })
}
```

- [ ] **Step 5: 用 curl 手动测试 API（开发服务器运行中）**

```bash
# 新建日报
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{"type":"daily","date":"2026-03-26","content":"测试报告内容"}'
```
预期：返回 `{"id":"2026-03-26-...","type":"daily",...}` 201

```bash
# 获取列表
curl "http://localhost:3000/api/reports?type=daily"
```
预期：返回包含刚才报告的数组

- [ ] **Step 6: Commit**

```bash
git add app/api/
git commit -m "feat: add reports CRUD and file upload API routes"
```

---

## Task 5: SectionCard 组件（主页卡片）

**Files:**
- Create: `components/SectionCard.tsx`
- Create: `__tests__/components/SectionCard.test.tsx`

- [ ] **Step 1: 写测试**

```tsx
// __tests__/components/SectionCard.test.tsx
import { render, screen } from '@testing-library/react'
import SectionCard from '@/components/SectionCard'

const props = {
  type: 'daily' as const,
  count: 3,
}

test('renders section name', () => {
  render(<SectionCard {...props} />)
  expect(screen.getByText('日报')).toBeInTheDocument()
})

test('renders report count', () => {
  render(<SectionCard {...props} />)
  expect(screen.getByText('3')).toBeInTheDocument()
})

test('renders link to correct path', () => {
  render(<SectionCard {...props} />)
  expect(screen.getByRole('link')).toHaveAttribute('href', '/daily')
})
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npx jest __tests__/components/SectionCard.test.tsx
```
预期：FAIL

- [ ] **Step 3: 实现 SectionCard**

```tsx
// components/SectionCard.tsx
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
```

- [ ] **Step 4: 运行测试，确认通过**

```bash
npx jest __tests__/components/SectionCard.test.tsx
```
预期：PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add components/SectionCard.tsx __tests__/components/SectionCard.test.tsx
git commit -m "feat: add SectionCard component"
```

---

## Task 6: 主页

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`（添加 hover 样式）

- [ ] **Step 1: 实现主页**

```tsx
// app/page.tsx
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
      {/* 顶部导航 */}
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

      {/* 主体 */}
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
```

- [ ] **Step 2: 在 globals.css 添加卡片 hover 样式**

```css
/* 追加到 app/globals.css */
.section-card { transition: border-color .2s, transform .15s; }
.section-card:hover { transform: translateY(-2px); }
.section-card-daily:hover  { border-color: rgba(129,140,248,.45) !important; }
.section-card-weekly:hover { border-color: rgba(52,211,153,.45) !important; }
.section-card-monthly:hover{ border-color: rgba(251,146,60,.45) !important; }
```

- [ ] **Step 3: 验证主页**

```bash
npm run dev
```
打开 http://localhost:3000，确认三张卡片正常显示，hover 有动效。

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx app/globals.css
git commit -m "feat: implement home page with three section cards"
```

---

## Task 7: 列表页 & ReportListItem 组件

**Files:**
- Create: `components/ReportListItem.tsx`
- Create: `app/[type]/page.tsx`

- [ ] **Step 1: 写 ReportListItem 测试**

```tsx
// __tests__/components/ReportListItem.test.tsx
import { render, screen } from '@testing-library/react'
import ReportListItem from '@/components/ReportListItem'
import type { ReportIndex } from '@/lib/types'

const item: ReportIndex = {
  id: 'test-1',
  date: '2026-03-26',
  title: '今日工作完成',
  hasAttachment: true,
  updatedAt: '2026-03-26T10:00:00Z',
}

test('renders date and title', () => {
  render(<ReportListItem item={item} type="daily" />)
  expect(screen.getByText('2026-03-26')).toBeInTheDocument()
  expect(screen.getByText('今日工作完成')).toBeInTheDocument()
})

test('shows attachment badge when hasAttachment is true', () => {
  render(<ReportListItem item={item} type="daily" />)
  expect(screen.getByText(/附件/)).toBeInTheDocument()
})
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npx jest __tests__/components/ReportListItem.test.tsx
```

- [ ] **Step 3: 实现 ReportListItem**

```tsx
// components/ReportListItem.tsx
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
```

- [ ] **Step 4: 运行测试，确认通过**

```bash
npx jest __tests__/components/ReportListItem.test.tsx
```
预期：PASS

- [ ] **Step 5: 实现列表页**

```tsx
// app/[type]/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isValidType } from '@/lib/config'
import { TYPE_CONFIG } from '@/lib/config'
import { getIndex } from '@/lib/blob'
import ReportListItem from '@/components/ReportListItem'
import type { ReportType } from '@/lib/types'

export default async function ListPage({ params }: { params: { type: string } }) {
  if (!isValidType(params.type)) notFound()
  const type = params.type as ReportType
  const cfg = TYPE_CONFIG[type]
  const items = await getIndex(type)

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px', height: 52,
        display: 'flex', alignItems: 'center',
        position: 'sticky', top: 0,
        background: 'rgba(11,17,32,.92)', backdropFilter: 'blur(12px)', zIndex: 10,
      }}>
        <Link href="/" style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>‹ 返回</Link>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 700, color: cfg.color }}>
          {cfg.name}
        </div>
        <Link
          href={`/${type}/new`}
          style={{
            fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 6,
            background: cfg.bgColor, color: cfg.color, textDecoration: 'none',
          }}
        >
          + 新建
        </Link>
      </header>

      <div style={{ padding: '24px 28px 80px', maxWidth: 600, margin: '0 auto' }}>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-3)', fontSize: 13, lineHeight: 2 }}>
            还没有{cfg.name}<br />点击右上角「+ 新建」开始记录
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {items.map(item => (
              <ReportListItem key={item.id} item={item} type={type} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 6: 验证**

打开 http://localhost:3000/daily，确认导航栏显示"日报"，「+ 新建」按钮可见，空列表显示提示文案。

- [ ] **Step 7: Commit**

```bash
git add components/ReportListItem.tsx app/\[type\]/page.tsx __tests__/components/ReportListItem.test.tsx
git commit -m "feat: add list page and ReportListItem component"
```

---

## Task 8: 新建/编辑页（含 FileUpload 组件）

**Files:**
- Create: `components/FileUpload.tsx`
- Create: `components/ReportForm.tsx`
- Create: `app/[type]/new/page.tsx`
- Create: `app/[type]/[id]/edit/page.tsx`

- [ ] **Step 1: 写 ReportForm 测试**

```tsx
// __tests__/components/ReportForm.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ReportForm from '@/components/ReportForm'

const mockSubmit = jest.fn()

test('renders date and content fields', () => {
  render(<ReportForm type="daily" onSubmit={mockSubmit} />)
  expect(screen.getByLabelText(/日期/i)).toBeInTheDocument()
  expect(screen.getByLabelText(/内容/i)).toBeInTheDocument()
})

test('submit button is disabled when content is empty', () => {
  render(<ReportForm type="daily" onSubmit={mockSubmit} />)
  expect(screen.getByRole('button', { name: /保存/ })).toBeDisabled()
})

test('submit button enables when content is entered', async () => {
  const user = userEvent.setup()
  render(<ReportForm type="daily" onSubmit={mockSubmit} />)
  await user.type(screen.getByLabelText(/内容/i), '今日工作内容')
  expect(screen.getByRole('button', { name: /保存/ })).toBeEnabled()
})
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npx jest __tests__/components/ReportForm.test.tsx
```

- [ ] **Step 3: 实现 FileUpload 组件**

```tsx
// components/FileUpload.tsx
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
```

- [ ] **Step 4: 实现 ReportForm**

```tsx
// components/ReportForm.tsx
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

  const inputStyle = {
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
```

- [ ] **Step 5: 运行测试，确认通过**

```bash
npx jest __tests__/components/ReportForm.test.tsx
```
预期：PASS (3 tests)

- [ ] **Step 6: 实现新建页**

```tsx
// app/[type]/new/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isValidType } from '@/lib/config'
import { TYPE_CONFIG } from '@/lib/config'
import ReportFormWrapper from './ReportFormWrapper'
import type { ReportType } from '@/lib/types'

export default function NewPage({ params }: { params: { type: string } }) {
  if (!isValidType(params.type)) notFound()
  const type = params.type as ReportType
  const cfg = TYPE_CONFIG[type]

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px', height: 52,
        display: 'flex', alignItems: 'center',
        position: 'sticky', top: 0,
        background: 'rgba(11,17,32,.92)', backdropFilter: 'blur(12px)', zIndex: 10,
      }}>
        <Link href={`/${type}`} style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>‹ 返回</Link>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 700, color: cfg.color }}>
          新建{cfg.name}
        </div>
        <div style={{ width: 60 }} />
      </header>
      <div style={{ padding: '24px 28px 80px', maxWidth: 560, margin: '0 auto' }}>
        <ReportFormWrapper type={type} />
      </div>
    </div>
  )
}
```

创建 `app/[type]/new/ReportFormWrapper.tsx`（Client Component，处理 API 调用）：

```tsx
// app/[type]/new/ReportFormWrapper.tsx
'use client'
import ReportForm from '@/components/ReportForm'
import type { ReportType, Attachment } from '@/lib/types'

export default function ReportFormWrapper({ type }: { type: ReportType }) {
  async function handleSubmit(data: { date: string; content: string; attachments: Attachment[] }) {
    await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...data }),
    })
  }
  return <ReportForm type={type} onSubmit={handleSubmit} />
}
```

- [ ] **Step 7: 验证新建页**

打开 http://localhost:3000/daily/new，填写内容，点保存，确认跳转回列表页。

- [ ] **Step 8: Commit**

```bash
git add components/ app/\[type\]/new/
git commit -m "feat: add new report page with form and file upload"
```

---

## Task 9: 报告详情页

**Files:**
- Create: `app/[type]/[id]/page.tsx`

- [ ] **Step 1: 实现详情页**

```tsx
// app/[type]/[id]/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isValidType } from '@/lib/config'
import { TYPE_CONFIG } from '@/lib/config'
import { getReport } from '@/lib/blob'
import DeleteButton from './DeleteButton'
import type { ReportType } from '@/lib/types'

export default async function DetailPage({ params }: { params: { type: string; id: string } }) {
  if (!isValidType(params.type)) notFound()
  const type = params.type as ReportType
  const report = await getReport(type, params.id)
  if (!report) notFound()
  const cfg = TYPE_CONFIG[type]

  const days = ['日','一','二','三','四','五','六']
  const d = new Date(report.date)
  const weekday = '周' + days[d.getDay()]

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px', height: 52,
        display: 'flex', alignItems: 'center',
        position: 'sticky', top: 0,
        background: 'rgba(11,17,32,.92)', backdropFilter: 'blur(12px)', zIndex: 10,
      }}>
        <Link href={`/${type}`} style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>‹ 返回</Link>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 700, color: cfg.color }}>
          {cfg.name}详情
        </div>
        <Link href={`/${type}/${report.id}/edit`} style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>编辑</Link>
      </header>

      <div style={{ padding: '28px 28px 80px', maxWidth: 600, margin: '0 auto' }}>
        {/* 日期 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, background: cfg.bgColor, color: cfg.color }}>
            {report.date}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{weekday}</div>
        </div>

        {/* 内容 */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
          padding: '20px 22px', fontSize: 14, color: 'var(--text-2)', lineHeight: 1.85,
          marginBottom: 16, minHeight: 120, whiteSpace: 'pre-wrap',
        }}>
          {report.content}
        </div>

        {/* 附件 */}
        {report.attachments.map(att => (
          <div key={att.url} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
            padding: '14px 18px', marginBottom: 16,
          }}>
            <span style={{ fontSize: 22 }}>📄</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{att.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                {att.size > 1024 * 1024 ? `${(att.size / 1024 / 1024).toFixed(1)} MB` : `${Math.round(att.size / 1024)} KB`}
              </div>
            </div>
            <a href={att.url} download={att.name} style={{
              fontSize: 12, padding: '6px 12px', borderRadius: 6,
              background: cfg.bgColor, color: cfg.color, textDecoration: 'none', fontWeight: 500,
            }}>
              下载
            </a>
          </div>
        ))}

        {/* 操作 */}
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href={`/${type}/${report.id}/edit`} style={{
            flex: 1, padding: 11, borderRadius: 8, fontSize: 13, fontWeight: 600,
            border: '1px solid var(--border-2)', background: 'var(--surface)', color: 'var(--text-2)',
            textDecoration: 'none', textAlign: 'center',
          }}>
            编辑
          </Link>
          <DeleteButton type={type} id={report.id} />
        </div>
      </div>
    </div>
  )
}
```

创建 `app/[type]/[id]/DeleteButton.tsx`（Client Component）：

```tsx
// app/[type]/[id]/DeleteButton.tsx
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
```

- [ ] **Step 2: 验证详情页**

创建一篇报告后，点击列表中的条目，确认详情页显示日期、内容、附件下载链接，删除按钮有确认弹窗。

- [ ] **Step 3: Commit**

```bash
git add app/\[type\]/\[id\]/
git commit -m "feat: add report detail page with delete functionality"
```

---

## Task 10: 编辑页

**Files:**
- Create: `app/[type]/[id]/edit/page.tsx`
- Create: `app/[type]/[id]/edit/EditFormWrapper.tsx`

- [ ] **Step 1: 实现编辑页**

```tsx
// app/[type]/[id]/edit/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isValidType } from '@/lib/config'
import { TYPE_CONFIG } from '@/lib/config'
import { getReport } from '@/lib/blob'
import EditFormWrapper from './EditFormWrapper'
import type { ReportType } from '@/lib/types'

export default async function EditPage({ params }: { params: { type: string; id: string } }) {
  if (!isValidType(params.type)) notFound()
  const type = params.type as ReportType
  const report = await getReport(type, params.id)
  if (!report) notFound()
  const cfg = TYPE_CONFIG[type]

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{
        borderBottom: '1px solid var(--border)', padding: '0 28px', height: 52,
        display: 'flex', alignItems: 'center',
        position: 'sticky', top: 0,
        background: 'rgba(11,17,32,.92)', backdropFilter: 'blur(12px)', zIndex: 10,
      }}>
        <Link href={`/${type}/${report.id}`} style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none' }}>‹ 返回</Link>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 700, color: cfg.color }}>
          编辑{cfg.name}
        </div>
        <div style={{ width: 60 }} />
      </header>
      <div style={{ padding: '24px 28px 80px', maxWidth: 560, margin: '0 auto' }}>
        <EditFormWrapper type={type} report={report} />
      </div>
    </div>
  )
}
```

```tsx
// app/[type]/[id]/edit/EditFormWrapper.tsx
'use client'
import ReportForm from '@/components/ReportForm'
import type { Report, ReportType, Attachment } from '@/lib/types'

export default function EditFormWrapper({ type, report }: { type: ReportType; report: Report }) {
  async function handleSubmit(data: { date: string; content: string; attachments: Attachment[] }) {
    await fetch(`/api/reports/${report.id}?type=${type}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...data }),
    })
  }
  return <ReportForm type={type} initial={report} onSubmit={handleSubmit} />
}
```

- [ ] **Step 2: 验证编辑页**

打开任意报告详情页，点击「编辑」，确认表单预填了原有内容，修改后保存跳回列表页。

- [ ] **Step 3: Commit**

```bash
git add app/\[type\]/\[id\]/edit/
git commit -m "feat: add edit report page"
```

---

## Task 11: 部署到 Vercel

**Files:**
- Create: `.env.local`（本地，不提交）
- Vercel 环境变量配置

- [ ] **Step 1: 推送代码到 GitHub**

```bash
# 在 GitHub 创建新仓库 ray-report，然后：
git remote add origin https://github.com/<your-username>/ray-report.git
git push -u origin main
```

- [ ] **Step 2: 在 Vercel 创建项目**

1. 打开 https://vercel.com/new
2. 选择 ray-report 仓库，点击 Import
3. Framework Preset 选 **Next.js**（自动识别）
4. 点击 **Deploy**（先部署一次，初始化项目）

- [ ] **Step 3: 创建 Vercel Blob Store**

1. 进入 Vercel 项目 → **Storage** 标签
2. 点击 **Connect Store** → 选择 **Blob** → 创建
3. 命名为 `ray-report-blob`，点击 Create & Continue
4. 选择与项目关联，确认 `BLOB_READ_WRITE_TOKEN` 已自动注入环境变量

- [ ] **Step 4: 更新本地 .env.local**

```bash
vercel env pull .env.local
```
确认 `.env.local` 中有 `BLOB_READ_WRITE_TOKEN=vercel_blob_...`

- [ ] **Step 5: 重新部署**

```bash
git push origin main
```
Vercel 自动触发部署，等待完成。

- [ ] **Step 6: 验证线上功能**

打开 Vercel 提供的域名，依次验证：
- 主页三张卡片正常显示
- 新建日报（带附件）→ 保存成功
- 列表页看到刚才的报告
- 点击进入详情，附件可下载
- 删除报告后列表更新

- [ ] **Step 7: 最终 Commit**

```bash
git add .
git commit -m "chore: production deployment verified"
git push origin main
```

---

## 全量测试

```bash
npx jest --coverage
```
预期：所有测试 PASS，关键模块覆盖率 > 80%。
