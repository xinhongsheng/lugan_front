<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { exportDaily, listDaily, listSpecAmount, summary } from '@/api/merchantStatController'
import { listMySkus } from '@/api/productSkuController'
import { yuan } from '@/utils/merchantFormat'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPager from '@/components/MerchantPager.vue'

const loading = ref(false)
const exporting = ref(false)
const summaryData = ref<API.MerchantStatSummaryVO>({})
const days = ref<API.MerchantStatDayVO[]>([])
const chartDays = ref<API.MerchantStatDayVO[]>([])
const specs = ref<API.MerchantStatSpecVO[]>([])
const skuNames = ref<string[]>([])
const total = ref(0)
const query = reactive<API.MerchantStatQueryRequest>({ current: 1, pageSize: 10, skuName: '', days: 14 })

const finding = computed(() => {
  const amount = Number(summaryData.value.totalAmount ?? 0)
  if (amount === 0) {
    return '这个窗口还没有现货实收。待付款和已取消不计入。'
  }
  const peak = peakDay.value
  const peakText = peak && Number(peak.amount ?? 0) > 0 ? `，${peak.statDate} 最高，当天 ${yuan(peak.amount)}` : ''
  return `窗口内现货实收 ${yuan(amount)}${peakText}。`
})

const delta = computed(() => {
  const value = Number(summaryData.value.deltaAmount ?? 0)
  if (value === 0) {
    return { cls: '', text: '前后两段持平' }
  }
  return {
    cls: value > 0 ? 'desk-up' : 'desk-down',
    text: `${value > 0 ? '+' : '-'}${yuan(Math.abs(value))}`,
  }
})

const peakDay = computed(() => {
  if (chartDays.value.length === 0) {
    return undefined
  }
  return chartDays.value.reduce(
    (best, item) => (Number(item.amount ?? 0) > Number(best.amount ?? 0) ? item : best),
    chartDays.value[0],
  )
})

const maxAmount = computed(() => {
  const values = chartDays.value.map((item) => Number(item.amount ?? 0))
  return values.length === 0 ? 0 : Math.max(...values)
})

const chart = computed(() => {
  const width = 720
  const height = 208
  const padLeft = 52
  const padRight = 8
  const padTop = 22
  const padBottom = 28
  const innerW = width - padLeft - padRight
  const innerH = height - padTop - padBottom
  const top = axisTop(maxAmount.value)
  const rows = chartDays.value
  const slot = rows.length > 0 ? innerW / rows.length : innerW
  const barW = Math.min(16, slot * 0.46)
  const grid: string[] = []
  const steps = 4
  for (let index = 0; index <= steps; index += 1) {
    const value = (top / steps) * index
    const y = padTop + innerH - (top === 0 ? 0 : (value / top) * innerH)
    grid.push(
      `<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="${index === 0 ? '#c9cdd4' : '#e5e6eb'}" stroke-width="1"/>`,
    )
    grid.push(
      `<text x="${padLeft - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#5c6573" font-size="12">${Math.round(value)}</text>`,
    )
  }
  const bars: string[] = []
  const labels: string[] = []
  rows.forEach((row, index) => {
    const amount = Number(row.amount ?? 0)
    const h = top === 0 ? 0 : (amount / top) * innerH
    const x = padLeft + slot * index + (slot - barW) / 2
    const y = padTop + innerH - h
    if (amount > 0) {
      bars.push(
        `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(h, 0).toFixed(1)}" fill="#165dff"/>`,
      )
    }
    const cx = padLeft + slot * index + slot / 2
    labels.push(
      `<text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="#5c6573" font-size="12">${(row.statDate || '').slice(8)}</text>`,
    )
  })
  return { width, height, svg: [...grid, ...bars, ...labels].join('') }
})

function axisTop(max: number) {
  if (max <= 0) {
    return 100
  }
  const rough = max * 1.15
  const step = rough > 800 ? 200 : rough > 400 ? 100 : rough > 200 ? 50 : 20
  return Math.ceil(rough / step) * step
}

function specWidth(amount?: number) {
  const first = Number(specs.value[0]?.amount ?? 0)
  if (!first) {
    return '0%'
  }
  return `${((Number(amount ?? 0) / first) * 88).toFixed(1)}%`
}

async function loadSkus() {
  const response = await listMySkus().catch(() => undefined)
  const rows = response?.data.code === 0 ? response.data.data ?? [] : []
  skuNames.value = [...new Set(rows.map((item) => item.skuName || '默认规格'))]
}

function filters() {
  return {
    skuName: query.skuName || undefined,
    days: query.days ?? 14,
  }
}

async function load() {
  loading.value = true
  try {
    const [summaryResponse, specResponse, dayResponse, chartResponse] = await Promise.all([
      summary(filters()),
      listSpecAmount(filters()),
      listDaily({ ...filters(), current: query.current, pageSize: query.pageSize }),
      listDaily({ ...filters(), current: 1, pageSize: 90 }),
    ])
    if (summaryResponse.data.code !== 0) {
      message.error(summaryResponse.data.message || '统计加载失败')
      return
    }
    summaryData.value = summaryResponse.data.data ?? {}
    specs.value = specResponse.data.code === 0 ? specResponse.data.data ?? [] : []
    days.value = dayResponse.data.code === 0 ? dayResponse.data.data?.list ?? [] : []
    total.value = Number(dayResponse.data.data?.total ?? 0)
    chartDays.value = chartResponse.data.code === 0 ? chartResponse.data.data?.list ?? [] : []
  } finally {
    loading.value = false
  }
}

function changePage(page: number) {
  query.current = page
  load()
}

function reset() {
  query.skuName = ''
  query.days = 14
  query.current = 1
  load()
}

async function exportCsv() {
  exporting.value = true
  try {
    const response = await exportDaily(
      { queryRequest: filters() as API.MerchantStatQueryRequest },
      { responseType: 'blob' },
    )
    const blob = response.data as unknown as Blob
    if (blob.type.includes('json')) {
      const body = JSON.parse(await blob.text()) as { message?: string }
      message.error(body.message || '导出失败')
      return
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '经营统计.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  } catch {
    message.error('导出失败')
  } finally {
    exporting.value = false
  }
}

onMounted(async () => {
  await loadSkus()
  await load()
})
</script>

<template>
  <div id="merchant-stat-page">
    <MerchantGate>
      <MerchantPageHead title="经营统计" :finding="finding">
        <template #actions>
          <button type="button" class="desk-btn" :disabled="exporting" @click="exportCsv">
            {{ exporting ? '导出中…' : '导出明细' }}
          </button>
        </template>
      </MerchantPageHead>

      <div class="desk-page">
        <section class="desk-kpis">
          <div class="desk-kpi lead">
            <span>现货实收</span>
            <b>{{ yuan(summaryData.totalAmount) }}</b>
            <em>前后两段 <span :class="delta.cls">{{ delta.text }}</span></em>
          </div>
          <div class="desk-kpi">
            <span>实收单数</span>
            <b>{{ summaryData.orderCount ?? 0 }}</b>
            <em>不含待付款和已取消</em>
          </div>
          <div class="desk-kpi">
            <span>客单价</span>
            <b>{{ yuan(summaryData.avgAmount) }}</b>
            <em>按 {{ summaryData.orderCount ?? 0 }} 单平均</em>
          </div>
          <div class="desk-kpi">
            <span>待装箱</span>
            <b>{{ summaryData.waitingShipCount ?? 0 }}</b>
            <em>库存预警 {{ summaryData.lowStockCount ?? 0 }} 个规格</em>
          </div>
        </section>

        <form class="desk-card desk-filters" @submit.prevent="load">
          <label class="desk-field">
            <span>规格</span>
            <select v-model="query.skuName">
              <option value="">全部规格</option>
              <option v-for="item in skuNames" :key="item" :value="item">{{ item }}</option>
            </select>
          </label>
          <label class="desk-field">
            <span>窗口</span>
            <select v-model.number="query.days">
              <option :value="7">近 7 天</option>
              <option :value="14">近 14 天</option>
              <option :value="30">近 30 天</option>
              <option :value="90">近 90 天</option>
            </select>
          </label>
          <div class="desk-filter-actions">
            <button type="submit" class="desk-btn primary">查询</button>
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <div class="desk-chart-row">
          <section class="desk-card">
            <div class="desk-card-h">
              <h2>每日实收</h2>
              <span class="desk-hint">{{ summaryData.startDate || '—' }} 至 {{ summaryData.endDate || '—' }} · 元</span>
            </div>
            <svg v-if="chartDays.length" class="desk-chart" :viewBox="`0 0 ${chart.width} ${chart.height}`" role="img" aria-label="每日现货实收">
              <g v-html="chart.svg" />
            </svg>
            <div v-else class="desk-empty">{{ loading ? '加载中…' : '这个窗口没有实收数据。' }}</div>
          </section>

          <section class="desk-card">
            <div class="desk-card-h"><h2>规格实收</h2></div>
            <template v-if="specs.length">
              <div v-for="(item, index) in specs" :key="item.skuName" class="desk-rank-row">
                <div class="desk-rank-top">
                  <span>{{ item.skuName || '未命名规格' }}（{{ item.quantity ?? 0 }} 件）</span>
                  <span class="desk-num">{{ yuan(item.amount) }}</span>
                </div>
                <div class="desk-rank-bar"><i :class="{ hot: index === 0 }" :style="{ width: specWidth(item.amount) }" /></div>
              </div>
            </template>
            <div v-else class="desk-empty">这个范围还没有实收。</div>
          </section>
        </div>

        <section class="desk-card">
          <div class="desk-card-h">
            <h2>按日明细</h2>
            <span class="desk-hint">共 {{ total }} 天</span>
          </div>
          <div class="desk-table-scroll">
            <table class="desk-table">
              <thead>
                <tr>
                  <th>日期</th>
                  <th class="num">实收</th>
                  <th class="num">订单数</th>
                  <th class="num">待发货</th>
                  <th>当日最高规格</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="days.length === 0">
                  <td class="desk-empty" colspan="5">{{ loading ? '加载中…' : '没有明细。' }}</td>
                </tr>
                <tr v-for="row in days" :key="row.statDate">
                  <td>{{ row.statDate }}</td>
                  <td class="num">{{ yuan(row.amount) }}</td>
                  <td class="num">{{ row.orderCount ?? 0 }}</td>
                  <td class="num">{{ row.waitingShipCount ?? 0 }}</td>
                  <td>{{ row.topSkuName || '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <MerchantPager :total="total" :current="query.current || 1" :page-size="query.pageSize || 10" @change="changePage" />
        </section>
      </div>
    </MerchantGate>
  </div>
</template>
