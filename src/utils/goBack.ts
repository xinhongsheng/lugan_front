import type { Router } from 'vue-router'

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
