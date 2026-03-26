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
