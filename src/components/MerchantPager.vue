<script setup lang="ts">
/**
 * 分页条。total 由后端返回，可能是字符串。
 */
const props = defineProps<{
  total: number
  current: number
  pageSize: number
}>()

const emit = defineEmits<{
  (event: 'change', page: number): void
}>()

function pages() {
  return Math.max(1, Math.ceil(props.total / props.pageSize))
}

function label() {
  if (props.total === 0) {
    return '共 0 条'
  }
  const start = (props.current - 1) * props.pageSize + 1
  const end = Math.min(props.current * props.pageSize, props.total)
  return `第 ${start}–${end} 条，共 ${props.total} 条`
}

function goto(page: number) {
  if (page < 1 || page > pages() || page === props.current) {
    return
  }
  emit('change', page)
}
</script>

<template>
  <div class="desk-pager">
    <span>{{ label() }}</span>
    <div class="desk-pager-btns">
      <button type="button" class="desk-btn" :disabled="current <= 1" @click="goto(current - 1)">上一页</button>
      <span class="desk-num">{{ current }} / {{ pages() }}</span>
      <button type="button" class="desk-btn" :disabled="current >= pages()" @click="goto(current + 1)">下一页</button>
    </div>
  </div>
</template>
