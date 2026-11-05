<script setup lang="ts">
/**
 * 状态标签。颜色口径与预览一致：待办黄、成功绿、失败红、进行中蓝、其余灰。
 */
const PILL: Record<string, string> = {
  pending: 'wait',
  draft: 'muted',
  passed: 'ok',
  rejected: 'bad',
  unpaid: 'muted',
  unshipped: 'wait',
  unreceived: 'info',
  uncommented: 'wait',
  finished: 'ok',
  cancelled: 'muted',
  applying: 'wait',
  approved: 'ok',
  none: 'muted',
  unpaidDeposit: 'muted',
  unpaidBalance: 'wait',
  closed: 'muted',
  running: 'info',
  ended: 'muted',
  active: 'ok',
  inactive: 'muted',
  voided: 'bad',
  unbound: 'muted',
}

defineProps<{
  text?: string
  tone?: string
}>()

function toneOf(text?: string, tone?: string) {
  if (tone) {
    return tone
  }
  return (text && PILL[text]) || 'muted'
}
</script>

<template>
  <span class="desk-pill" :class="toneOf(text, tone)">{{ text || '—' }}</span>
</template>
