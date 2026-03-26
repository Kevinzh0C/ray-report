# ray的报告 — 设计文档

**日期：** 2026-03-26
**技术栈：** Next.js + Vercel Blob
**部署：** Vercel
**访问权限：** 个人使用，无需登录

---

## 功能概述

一个个人报告管理网站，支持日报、周报、月报三类报告的创建、上传和查看。

---

## 页面结构

### 1. 主页（`/`）
- 标题：ray的报告
- 三张卡片：日报（紫色）、周报（绿色）、月报（橙色）
- 点击卡片进入对应报告列表
- 底部显示最近更新时间和总报告数

### 2. 报告列表页（`/daily` `/weekly` `/monthly`）
- 顶部导航：返回按钮 + 类型标题 + 「+ 新建」按钮
- 报告列表按日期倒序排列，每条显示：日期、标题/摘要、内容类型（文字/附件）
- 点击每条进入详情页

### 3. 新建/编辑页（`/daily/new` `/daily/[id]/edit`）
- 字段：日期（默认今天）、内容文本框、附件上传（可选）
- 支持同时有文字内容和附件
- 「保存」按钮提交

### 4. 报告详情页（`/daily/[id]`）
- 显示日期、文字内容、附件下载链接
- 「编辑」和「删除」按钮

---

## 数据模型

每篇报告存为一个 JSON 文件，附件存 Vercel Blob：

```json
{
  "id": "2026-03-26-001",
  "type": "daily",
  "date": "2026-03-26",
  "content": "今日工作内容...",
  "attachments": [
    {
      "name": "report.pdf",
      "url": "https://blob.vercel-storage.com/...",
      "size": 204800
    }
  ],
  "createdAt": "2026-03-26T10:00:00Z",
  "updatedAt": "2026-03-26T10:00:00Z"
}
```

报告元数据索引存于 Vercel Blob 中的 `index.json`，按类型分 `daily/index.json`、`weekly/index.json`、`monthly/index.json`。

---

## 技术架构

```
Next.js App Router
├── app/
│   ├── page.tsx                  # 主页（三栏目卡片）
│   ├── [type]/
│   │   ├── page.tsx              # 列表页（daily/weekly/monthly）
│   │   ├── new/page.tsx          # 新建报告
│   │   └── [id]/
│   │       ├── page.tsx          # 报告详情
│   │       └── edit/page.tsx     # 编辑报告
│   └── api/
│       ├── reports/route.ts      # GET 列表 / POST 新建
│       ├── reports/[id]/route.ts # GET 详情 / PUT 更新 / DELETE 删除
│       └── upload/route.ts       # POST 上传附件到 Vercel Blob
└── components/
    ├── ReportCard.tsx
    ├── ReportForm.tsx
    └── FileUpload.tsx
```

**存储：**
- 报告 JSON 数据 → Vercel Blob（`reports/daily/`, `reports/weekly/`, `reports/monthly/`）
- 附件文件 → Vercel Blob（`attachments/`）

---

## 视觉设计

- 背景色：`#0f172a`（深海蓝黑）
- 日报主色：`#818cf8`（紫色）
- 周报主色：`#34d399`（绿色）
- 月报主色：`#fb923c`（橙色）
- 文字主色：`#f1f5f9`
- 次级文字：`#475569`
- 边框：`#1e293b`
- 字体：系统默认（PingFang SC / San Francisco）

---

## API 设计

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/reports?type=daily` | 获取报告列表 |
| POST | `/api/reports` | 新建报告 |
| GET | `/api/reports/[id]` | 获取报告详情 |
| PUT | `/api/reports/[id]` | 更新报告 |
| DELETE | `/api/reports/[id]` | 删除报告 |
| POST | `/api/upload` | 上传附件，返回 Blob URL |

---

## 范围外（不在本版本）

- 用户登录 / 权限控制
- 报告搜索
- 标签分类
- 数据导出
