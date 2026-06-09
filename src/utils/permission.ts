import type { UserRole } from '@/types'

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: '系统管理员',
  marketing: '市场部',
  partner: '合作机构',
}

export const ORDER_SOURCE_LABELS = {
  miniprogram: '小程序',
  institution: '机构',
  marketing_manual: '市场部手动',
} as const

export const ORDER_STATUS_LABELS = {
  pending_marketing_confirm: '待市场确认',
  confirmed: '已确认',
  completed: '已完成',
  cancelled: '已取消',
} as const

export const ACCOUNT_STATUS_LABELS = {
  enabled: '启用',
  disabled: '禁用',
} as const

export const INSTITUTION_STATUS_LABELS = {
  enabled: '启用',
  disabled: '停用',
} as const

export const PRODUCT_STATUS_LABELS = {
  on_shelf: '上架',
  off_shelf: '下架',
} as const

export function hasRole(userRole: UserRole, allowedRoles?: UserRole[]): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true
  return allowedRoles.includes(userRole)
}

export function formatAmount(amount: number): string {
  return `¥${amount.toFixed(2)}`
}

export function calcCooperationDuration(startTime: string): string {
  const start = new Date(startTime)
  const now = new Date()
  const months =
    (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  if (months < 1) return '不足1个月'
  if (months < 12) return `${months}个月`
  const years = Math.floor(months / 12)
  const remainMonths = months % 12
  return remainMonths > 0 ? `${years}年${remainMonths}个月` : `${years}年`
}
