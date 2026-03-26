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
