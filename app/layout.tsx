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
