<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart } from '@antv/g2'

const props = defineProps<{
  kind: 'line' | 'bar' | 'pie'
  data: Record<string, string | number | null>[]
}>()

const emit = defineEmits<{
  pick: [row: Record<string, string | number | null>]
}>()

const host = ref<HTMLElement>()
let chart: Chart | null = null
const palette = ['#d86a2a', '#2f7d57', '#c4a15a', '#3d5a80']

function draw() {
  if (!host.value) {
    return
  }
  chart?.destroy()
  chart = new Chart({ container: host.value, autoFit: true, height: 280, paddingBottom: 28 })
  const axisX = { title: false, labelAutoHide: true, labelAutoRotate: false, size: 28 }
  if (props.kind === 'line') {
    chart
      .line()
      .data(props.data)
      .encode('x', 'label')
      .encode('y', 'value')
      .encode('color', 'series')
      .scale('x', { tickCount: 6 })
      .scale('color', { range: palette })
      .scale('y', { nice: true })
      .axis('x', axisX)
      .axis('y', { title: false })
      .style('lineWidth', 2)
      .tooltip({ title: 'full' })
    chart
      .point()
      .data(props.data.filter((row) => row.value !== null && row.value !== undefined))
      .encode('x', 'label')
      .encode('y', 'value')
      .encode('color', 'series')
      .scale('color', { range: palette })
      .style('r', 3)
      .tooltip(false)
  } else if (props.kind === 'bar') {
    chart
      .interval()
      .data(props.data)
      .encode('x', 'label')
      .encode('y', 'value')
      .encode('color', 'series')
      .transform({ type: 'dodgeX' })
      .scale('x', { tickCount: 6 })
      .scale('color', { range: palette })
      .axis('x', axisX)
      .axis('y', { title: false })
      .tooltip({ title: 'full' })
  } else {
    chart
      .interval()
      .data(props.data)
      .encode('y', 'value')
      .encode('color', 'label')
      .transform({ type: 'stackY' })
      .coordinate({ type: 'theta', innerRadius: 0.62 })
      .scale('color', { range: palette })
      .legend('color', { position: 'bottom' })
    chart.on('element:click', (event: { data?: { data?: Record<string, string | number | null> } }) => {
      const row = event.data?.data
      if (row) {
        emit('pick', row)
      }
    })
  }
  chart.render()
}

function download(name: string) {
  const canvas = host.value?.querySelector('canvas')
  if (!canvas) {
    return
  }
  const link = document.createElement('a')
  link.href = canvas.toDataURL('image/png')
  link.download = name
  link.click()
}

onMounted(draw)
watch(() => [props.kind, props.data], draw, { deep: true })
onBeforeUnmount(() => chart?.destroy())
defineExpose({ download })
</script>

<template>
  <div ref="host" class="harvest-chart"></div>
</template>

<style scoped>
.harvest-chart {
  width: 100%;
  height: 280px;
}
</style>
