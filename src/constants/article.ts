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
