export const ARTICLE_TYPE_ENUM = ['notice', 'news', 'origin', 'knowledge', 'story'] as const

export const ARTICLE_TYPE_MAP: Record<(typeof ARTICLE_TYPE_ENUM)[number], string> = {
  notice: '平台公告',
  news: '产业资讯',
  origin: '产地介绍',
  knowledge: '产地科普',
  story: '农户故事',
}

export const ARTICLE_TYPE_OPTIONS = [
  { label: '平台公告', value: 'notice' },
  { label: '产业资讯', value: 'news' },
  { label: '产地介绍', value: 'origin' },
  { label: '产地科普', value: 'knowledge' },
  { label: '农户故事', value: 'story' },
]

export const ARTICLE_TYPE_COLOR_MAP: Record<(typeof ARTICLE_TYPE_ENUM)[number], string> = {
  notice: 'orange',
  news: 'green',
  origin: 'gold',
  knowledge: 'cyan',
  story: 'purple',
}

export const ARTICLE_TYPE_NOTICE = 'notice' as const

export const ARTICLE_TYPE_NEWS = 'news' as const

export const ARTICLE_TYPE_ORIGIN = 'origin' as const

export const ARTICLE_TYPE_KNOWLEDGE = 'knowledge' as const

export const ARTICLE_TYPE_STORY = 'story' as const

export const PUBLISH_STATUS_ENUM = [0, 1] as const

export const PUBLISH_STATUS_MAP: Record<(typeof PUBLISH_STATUS_ENUM)[number], string> = {
  0: '草稿',
  1: '已发布',
}

export const PUBLISH_STATUS_OPTIONS = [
  { label: '已发布', value: 1 },
  { label: '草稿', value: 0 },
]

export const PUBLISH_STATUS_COLOR_MAP: Record<(typeof PUBLISH_STATUS_ENUM)[number], string> = {
  0: 'default',
  1: 'green',
}

export const PUBLISH_STATUS_OFF = 0

export const PUBLISH_STATUS_ON = 1
