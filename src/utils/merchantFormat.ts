/**
 * 商家控制台的展示口径。金额一律以元为单位，后端字段已是元。
 */

/** 金额格式化，保留两位并加千分位。 */
export function yuan(amount?: number | string | null) {
  if (amount === undefined || amount === null || amount === '') {
    return '—'
  }
  const value = Number(amount)
  if (!Number.isFinite(value)) {
    return '—'
  }
  const negative = value < 0
  const abs = Math.abs(value)
  const whole = Math.floor(abs).toLocaleString('zh-CN')
  const cent = Math.round((abs - Math.floor(abs)) * 100)
  return `${negative ? '-' : ''}¥${whole}.${String(cent).padStart(2, '0')}`
}

/** 时间只保留到分钟，后端返回 ISO 串或纯日期都兼容。 */
export function minuteText(value?: string | null) {
  if (!value) {
    return '—'
  }
  return value.replace('T', ' ').slice(0, 16)
}

/** 日期只保留 yyyy-MM-dd。 */
export function dayText(value?: string | null) {
  if (!value) {
    return '—'
  }
  return value.replace('T', ' ').slice(0, 10)
}

/** 逗号分隔的图片地址拆成数组。 */
export function splitUrls(value?: string | null) {
  if (!value) {
    return []
  }
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
}

/** 商品行摘要，如「5斤 · 特级 × 2」。 */
export function itemSummary(skuName?: string, quantity?: number) {
  const name = skuName || '默认规格'
  return quantity ? `${name} × ${quantity}` : name
}

/** 订单里的第一个商品行，用于列表展示。 */
export function firstItem(itemList?: API.TradeOrderItemVO[]) {
  return itemList && itemList.length > 0 ? itemList[0] : undefined
}
