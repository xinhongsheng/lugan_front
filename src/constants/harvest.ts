export const HARVEST_SEASONS = ['2025', '2026', '2027']

export const HARVEST_GRAIN_OPTIONS = [
  { label: '按日', value: 'day' },
  { label: '按周', value: 'week' },
]

export const HARVEST_FEED_MAP: Record<string, string> = {
  order: '现货',
  presale: '预售',
  refund: '退款',
  claim: '赔付',
}

export const HARVEST_TRACE_REASON_MAP: Record<string, string> = {
  not_found: '查无此码',
  inactive: '溯源码未激活',
  incomplete: '链路不完整',
  tampered: '疑似被篡改',
  invalid: '核验未通过',
}

export const HARVEST_STATUS_MAP: Record<string, string> = {
  unpaid: '待付款',
  unshipped: '待发货',
  unreceived: '待收货',
  uncommented: '待评价',
  finished: '已完成',
  cancelled: '已取消',
  unpaidDeposit: '待付定金',
  unpaidBalance: '待付尾款',
  closed: '已关闭',
  applying: '申请中',
  approved: '已通过',
  rejected: '已驳回',
  none: '无',
}

export const HARVEST_ALERT_MAP: Record<string, string> = {
  stock: '库存',
  batch: '临期',
  price: '价格',
  trace: '溯源',
}

export const HARVEST_LEVEL_MAP: Record<string, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

export const HARVEST_LEVEL_COLOR: Record<string, string> = {
  high: 'red',
  medium: 'orange',
  low: 'green',
}
