import { AUDIT_STATUS_COLOR_MAP, AUDIT_STATUS_MAP } from '@/constants/product'

/** 审核状态文案，未知值原样返回。 */
export function auditText(value?: string) {
  return value ? AUDIT_STATUS_MAP[value as keyof typeof AUDIT_STATUS_MAP] || value : '—'
}

/** 审核状态标签颜色，未知值用默认色。 */
export function auditColor(value?: string) {
  return value ? AUDIT_STATUS_COLOR_MAP[value as keyof typeof AUDIT_STATUS_MAP] || 'default' : 'default'
}
