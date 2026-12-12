import type { Router } from 'vue-router'

/**
 * 去掉 query 和 hash，只留路径。空值返回空字符串。
 */
export function historyPathname(value: unknown) {
  if (typeof value !== 'string' || value.length === 0) {
    return ''
  }
  return value.split('?')[0].split('#')[0]
}

/**
 * 有上一层浏览记录时返回，直接打开页面时进入 fallback。
 */
export function goBack(router: Router, fallback: string) {
  const previous = window.history.state?.back
  if (typeof previous === 'string' && previous.length > 0) {
    router.back()
    return
  }
  void router.push(fallback)
}
