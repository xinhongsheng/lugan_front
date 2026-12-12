<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import type { TableColumnType } from 'ant-design-vue'
import { board } from '@/api/harvestController'
import { AREA_OPTIONS } from '@/constants/area'
import {
  HARVEST_ALERT_MAP,
  HARVEST_FEED_MAP,
  HARVEST_GRAIN_OPTIONS,
  HARVEST_LEVEL_COLOR,
  HARVEST_LEVEL_MAP,
  HARVEST_SEASONS,
  HARVEST_STATUS_MAP,
  HARVEST_TRACE_REASON_MAP,
} from '@/constants/harvest'
import HarvestChart from '@/components/HarvestChart.vue'

const router = useRouter()
const loading = ref(false)
const errorText = ref('')
const data = ref<API.HarvestBoardVO>()
const range = ref<[string, string]>()
const rangeTouched = ref(false)
const priceChart = ref<{ download: (name: string) => void }>()
const flowChart = ref<{ download: (name: string) => void }>()
const areaChart = ref<{ download: (name: string) => void }>()
const gradeChart = ref<{ download: (name: string) => void }>()
const query = reactive<API.HarvestBoardQueryRequest>({
  pickSeason: String(new Date().getFullYear()),
  grain: 'day',
  feedCurrent: 1,
  feedPageSize: 8,
})

const theme = {
  token: {
    colorPrimary: '#d86a2a',
    colorText: '#2c3338',
    borderRadius: 12,
    fontFamily: '"Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
}

const columns: TableColumnType[] = [
  { title: '时间', dataIndex: 'eventTime', width: 168 },
  { title: '类型', key: 'feedType', width: 72 },
  { title: '单号', dataIndex: 'bizNo', ellipsis: true },
  { title: '金额', dataIndex: 'amount', width: 90 },
  { title: '状态', key: 'status', width: 96 },
]

const priceRows = computed(() => foldPrice(data.value?.priceTrend))
const flowRows = computed(() => foldFlow(data.value?.flows))
const areaRows = computed(() => shareRows(data.value?.areaShares))
const gradeRows = computed(() => shareRows(data.value?.gradeShares))
const detailRows = computed(() => {
  const rows = data.value?.areaDetails ?? []
  if (!query.areaCode) {
    return rows
  }
  return rows.filter((row) => row.areaCode === query.areaCode)
})

function foldPrice(points?: API.HarvestTrendPointVO[]) {
  const rows: Record<string, string | number | null>[] = []
  for (const point of points ?? []) {
    const label = shortDate(point.label)
    const full = point.marker ? `${point.label || ''} · ${point.marker}` : point.label || ''
    rows.push({ label, full, series: '平台销售价', value: num(point.salePrice) })
    rows.push({ label, full, series: '产地挂牌低价', value: num(point.purchasePrice) })
  }
  return rows
}

function foldFlow(points?: API.HarvestFlowPointVO[]) {
  const rows: Record<string, string | number | null>[] = []
  for (const point of points ?? []) {
    const label = shortDate(point.label)
    const full = point.label || ''
    rows.push({ label, full, series: '农户供货', value: point.supplyQty ?? 0 })
    rows.push({ label, full, series: '现货成交', value: point.spotQty ?? 0 })
    rows.push({ label, full, series: '预售成交', value: point.presaleQty ?? 0 })
    rows.push({ label, full, series: '拼团成交', value: point.groupQty ?? 0 })
  }
  return rows
}

function shareRows(shares?: API.HarvestShareVO[]) {
  return (shares ?? []).map((item) => ({
    label: item.name || '未标注',
    value: item.qty ?? 0,
    code: item.code || '',
  }))
}

function shortDate(label?: string) {
  return (label || '').replace(/\d{4}-/g, '')
}

function num(value?: number) {
  return value === undefined || value === null ? null : Number(value)
}

function hasValue(rows: Record<string, string | number | null>[]) {
  return rows.some((row) => Number(row.value ?? 0) > 0)
}

function amountText(value?: number) {
  if (value === undefined || value === null) {
    return '—'
  }
  return Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function metricText(item: API.HarvestMetricVO) {
  if (item.value === undefined || item.value === null) {
    return '—'
  }
  if (item.unit === '元') {
    return amountText(item.value)
  }
  return Number(item.value).toLocaleString('zh-CN')
}

function rateText(rate?: number) {
  if (rate === undefined || rate === null) {
    return '—'
  }
  const sign = rate > 0 ? '+' : ''
  return `${sign}${rate}%`
}

function rateClass(item: API.HarvestMetricVO, rate?: number) {
  if (rate === undefined || rate === null || rate === 0) {
    return 'flat'
  }
  const up = rate > 0
  const good = item.upIsGood === false ? !up : up
  return good ? 'up' : 'down'
}

function spark(points?: number[]) {
  if (!points || points.length < 2) {
    return ''
  }
  const max = Math.max(...points)
  const min = Math.min(...points)
  const span = max - min || 1
  return points
    .map((value, index) => {
      const x = (index / (points.length - 1)) * 96
      const y = 26 - ((value - min) / span) * 20
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
}

function alertDetail(detail?: string) {
  if (!detail) {
    return ''
  }
  return HARVEST_TRACE_REASON_MAP[detail] || detail
}

function statusText(status?: string) {
  if (!status) {
    return '—'
  }
  return HARVEST_STATUS_MAP[status] || status
}

async function load() {
  loading.value = true
  errorText.value = ''
  try {
    const response = await board({
      ...query,
      startDate: rangeTouched.value ? range.value?.[0] : undefined,
      endDate: rangeTouched.value ? range.value?.[1] : undefined,
    })
    if (response.data.code !== 0 || !response.data.data) {
      errorText.value = response.data.message || '看板加载失败'
      return
    }
    data.value = response.data.data
    if (!rangeTouched.value && data.value.startDate && data.value.endDate) {
      range.value = [data.value.startDate, data.value.endDate]
    }
  } catch {
    errorText.value = '看板接口不可用，请确认后端已启动'
  } finally {
    loading.value = false
  }
}

function search() {
  query.feedCurrent = 1
  load()
}

function reset() {
  query.pickSeason = String(new Date().getFullYear())
  query.areaCode = undefined
  query.plotName = undefined
  query.fruitDiameter = undefined
  query.grain = 'day'
  query.keyword = undefined
  query.feedCurrent = 1
  range.value = undefined
  rangeTouched.value = false
  load()
}

function onRangeChange(_dates: unknown, dateStrings: [string, string] | null) {
  const start = dateStrings?.[0]
  const end = dateStrings?.[1]
  if (start && end) {
    rangeTouched.value = true
    range.value = [start, end]
  } else {
    rangeTouched.value = false
    range.value = undefined
  }
}

function onFeedPage(page: number, pageSize: number) {
  query.feedCurrent = page
  query.feedPageSize = pageSize
  load()
}

function openFeed(row: API.HarvestFeedVO) {
  if (row.targetPath) {
    router.push(row.targetPath)
  }
}

function openAlert(row: API.HarvestAlertVO) {
  if (row.targetPath) {
    router.push(row.targetPath)
  }
}

function feedRow(row: API.HarvestFeedVO) {
  return {
    onClick: () => openFeed(row),
  }
}

function onAreaPick(row: Record<string, string | number | null>) {
  const code = String(row.code || '')
  if (!code) {
    return
  }
  query.areaCode = code
  search()
}

onMounted(load)
</script>

<template>
  <a-config-provider :theme="theme">
    <div id="admin-harvest-page">
      <a-card :bordered="false" class="head">
        <div class="head-copy">
          <p class="eyebrow">采摘季 · 产地运营</p>
          <h1>产销行情看板</h1>
          <p class="note">{{ data?.statNote || '按采摘产季查看供货、成交、库存和风险。' }}</p>
        </div>
        <a-form layout="inline" class="filters">
          <a-form-item label="产季">
            <a-select v-model:value="query.pickSeason" allow-clear placeholder="不限" style="width: 96px">
              <a-select-option v-for="item in HARVEST_SEASONS" :key="item" :value="item">{{ item }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="日期">
            <a-range-picker :value="range" value-format="YYYY-MM-DD" @change="onRangeChange" />
          </a-form-item>
          <a-form-item label="乡镇">
            <a-select v-model:value="query.areaCode" allow-clear placeholder="全部" style="width: 110px">
              <a-select-option v-for="item in AREA_OPTIONS" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="村落">
            <a-select v-model:value="query.plotName" allow-clear placeholder="全部" style="width: 140px">
              <a-select-option v-for="item in data?.plots || []" :key="item" :value="item">{{ item }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="果径">
            <a-select v-model:value="query.fruitDiameter" allow-clear placeholder="全部" style="width: 120px">
              <a-select-option v-for="item in data?.diameters || []" :key="item" :value="item">{{ item }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="粒度">
            <a-radio-group v-model:value="query.grain" button-style="solid">
              <a-radio-button v-for="item in HARVEST_GRAIN_OPTIONS" :key="item.value" :value="item.value">{{ item.label }}</a-radio-button>
            </a-radio-group>
          </a-form-item>
          <a-form-item>
            <a-button type="primary" :loading="loading" @click="search">刷新</a-button>
          </a-form-item>
          <a-form-item>
            <a-button @click="reset">重置</a-button>
          </a-form-item>
        </a-form>
        <p v-if="data?.statTime" class="updated">数据更新时间 {{ data.statTime }}</p>
      </a-card>

      <a-alert v-if="errorText" type="error" show-icon :message="errorText" class="gap">
        <template #action>
          <a-button size="small" @click="load">重试</a-button>
        </template>
      </a-alert>

      <a-spin :spinning="loading">
        <section class="metrics">
          <a-card v-for="item in data?.metrics || []" :key="item.key" :bordered="false" class="metric">
            <a-tooltip :title="item.hint">
              <span class="metric-label">{{ item.label }}</span>
            </a-tooltip>
            <div class="metric-value">
              <strong>{{ metricText(item) }}</strong>
              <em>{{ item.unit }}</em>
            </div>
            <div class="metric-rates">
              <span :class="rateClass(item, item.momRate)">环比 {{ rateText(item.momRate) }}</span>
              <span :class="rateClass(item, item.yoyRate)">同比 {{ rateText(item.yoyRate) }}</span>
            </div>
            <svg v-if="spark(item.points)" class="spark" viewBox="0 0 96 28" aria-hidden="true">
              <path :d="spark(item.points)" />
            </svg>
          </a-card>
          <a-card v-if="!loading && !(data?.metrics || []).length" :bordered="false" class="metric empty-metric">
            <a-empty description="暂无指标" />
          </a-card>
        </section>

        <a-row :gutter="[16, 16]" class="gap">
          <a-col :xs="24" :xl="14">
            <a-card :bordered="false" title="行情价格趋势">
              <template #extra>
                <a-button size="small" :disabled="!hasValue(priceRows)" @click="priceChart?.download('价格趋势.png')">下载</a-button>
              </template>
              <HarvestChart v-if="hasValue(priceRows)" ref="priceChart" kind="line" :data="priceRows" />
              <a-empty v-else description="这个区间没有成交价" />
            </a-card>
          </a-col>
          <a-col :xs="24" :xl="10">
            <a-card :bordered="false" title="产销流向">
              <template #extra>
                <a-button size="small" :disabled="!hasValue(flowRows)" @click="flowChart?.download('产销流向.png')">下载</a-button>
              </template>
              <HarvestChart v-if="hasValue(flowRows)" ref="flowChart" kind="bar" :data="flowRows" />
              <a-empty v-else description="这个区间没有供货或成交" />
            </a-card>
          </a-col>
          <a-col :xs="24" :xl="12">
            <a-card :bordered="false" title="乡镇产量">
              <template #extra>
                <a-button size="small" :disabled="!hasValue(areaRows)" @click="areaChart?.download('乡镇产量.png')">下载</a-button>
              </template>
              <HarvestChart v-if="hasValue(areaRows)" ref="areaChart" kind="pie" :data="areaRows" @pick="onAreaPick" />
              <a-empty v-else description="没有可统计的乡镇供货" />
              <a-table
                v-if="detailRows.length"
                class="detail"
                size="small"
                :pagination="false"
                row-key="batchId"
                :scroll="{ x: 560 }"
                :data-source="detailRows"
                :columns="[
                  { title: '乡镇', dataIndex: 'areaName', width: 72 },
                  { title: '地块', dataIndex: 'plotName', width: 150, ellipsis: true },
                  { title: '批次', dataIndex: 'batchNo', width: 140 },
                  { title: '采摘日', dataIndex: 'pickDate', width: 110 },
                  { title: '份数', dataIndex: 'qty', width: 72 },
                ]"
              />
            </a-card>
          </a-col>
          <a-col :xs="24" :xl="12">
            <a-card :bordered="false" title="果径销量占比">
              <template #extra>
                <a-button size="small" :disabled="!hasValue(gradeRows)" @click="gradeChart?.download('果径销量.png')">下载</a-button>
              </template>
              <HarvestChart v-if="hasValue(gradeRows)" ref="gradeChart" kind="pie" :data="gradeRows" />
              <a-empty v-else description="没有按件成交的果径" />
            </a-card>
          </a-col>
        </a-row>

        <a-row :gutter="[16, 16]" class="gap">
          <a-col :xs="24" :xl="15">
            <a-card :bordered="false" title="最新订单">
              <div class="feed-bar">
                <a-input-search
                  v-model:value="query.keyword"
                  allow-clear
                  placeholder="单号"
                  style="width: 220px"
                  @search="search"
                />
              </div>
              <a-table
                class="feed"
                size="small"
                row-key="bizId"
                :columns="columns"
                :data-source="data?.feeds || []"
                :pagination="false"
                :custom-row="feedRow"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'feedType'">{{ HARVEST_FEED_MAP[record.feedType || ''] || record.feedType }}</template>
                  <template v-else-if="column.key === 'status'">{{ statusText(record.status) }}</template>
                  <template v-else-if="column.dataIndex === 'amount'">{{ amountText(record.amount) }}</template>
                </template>
              </a-table>
              <a-pagination
                class="pager"
                :current="query.feedCurrent"
                :page-size="query.feedPageSize"
                :total="Number(data?.feedTotal || 0)"
                size="small"
                show-size-changer
                :page-size-options="['8', '10', '20']"
                @change="onFeedPage"
              />
            </a-card>
          </a-col>
          <a-col :xs="24" :xl="9">
            <a-card :bordered="false" title="风险预警">
              <a-empty v-if="!(data?.alerts || []).length" description="当前没有预警" />
              <button
                v-for="item in data?.alerts || []"
                :key="`${item.alertType}-${item.bizId}-${item.title}`"
                type="button"
                class="alert"
                @click="openAlert(item)"
              >
                <a-tag :color="HARVEST_LEVEL_COLOR[item.level || ''] || 'default'">{{ HARVEST_LEVEL_MAP[item.level || ''] || item.level }}</a-tag>
                <span class="alert-type">{{ HARVEST_ALERT_MAP[item.alertType || ''] || item.alertType }}</span>
                <strong>{{ item.title }}</strong>
                <em>{{ alertDetail(item.detail) }}</em>
              </button>
            </a-card>
          </a-col>
        </a-row>

        <a-card :bordered="false" title="批次订阅" class="gap">
          <div class="subscribe">
            <div>
              <span>订阅人数</span>
              <strong>{{ data?.subscribe?.subscriberCount ?? 0 }}</strong>
            </div>
            <div>
              <span>待推送</span>
              <strong>{{ data?.subscribe?.pendingCount ?? 0 }}</strong>
            </div>
          </div>
          <p class="note">{{ data?.subscribe?.note || '还没有推送记录。' }}</p>
          <a-empty v-if="!(data?.subscribe?.pushes || []).length" description="暂无历史推送" />
          <ul v-else class="pushes">
            <li v-for="item in data?.subscribe?.pushes || []" :key="`${item.pushTime}-${item.title}`">
              <span>{{ item.pushTime }}</span>
              <strong>{{ item.title }}</strong>
              <em>{{ item.statusText }}</em>
            </li>
          </ul>
        </a-card>
      </a-spin>
    </div>
  </a-config-provider>
</template>

<style scoped>
#admin-harvest-page {
  color: #2c3338;
}

.head {
  background:
    linear-gradient(120deg, rgba(216, 106, 42, 0.12), rgba(47, 125, 87, 0.08) 42%, #fff 70%);
}

.eyebrow {
  margin: 0;
  color: #d86a2a;
  font-size: 12px;
  letter-spacing: 0.12em;
}

h1 {
  margin: 4px 0 8px;
  font-size: 28px;
  line-height: 1.2;
}

.note,
.updated {
  margin: 0;
  color: #6d655c;
  font-size: 13px;
  line-height: 1.6;
}

.filters {
  margin-top: 16px;
  row-gap: 8px;
}

.updated {
  margin-top: 8px;
}

.gap {
  margin-top: 16px;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}

.metric-label {
  color: #6d655c;
  cursor: help;
}

.metric-value {
  display: flex;
  gap: 6px;
  align-items: baseline;
  margin-top: 8px;
}

.metric-value strong {
  font-size: 26px;
  font-variant-numeric: tabular-nums;
}

.metric-value em,
.metric-rates {
  color: #6d655c;
  font-style: normal;
  font-size: 12px;
}

.metric-rates {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.up {
  color: #2f7d57;
}

.down {
  color: #c4472d;
}

.flat {
  color: #6d655c;
}

.spark {
  display: block;
  width: 96px;
  height: 28px;
  margin-top: 8px;
}

.spark path {
  fill: none;
  stroke: #d86a2a;
  stroke-width: 2;
}

.feed :deep(.ant-table-cell),
.detail :deep(.ant-table-cell) {
  white-space: nowrap;
}

.feed-bar,
.pager,
.detail {
  margin-top: 12px;
}

.pager {
  text-align: right;
}

.alert {
  display: grid;
  grid-template-columns: auto auto 1fr;
  gap: 6px 8px;
  width: 100%;
  margin: 0 0 8px;
  padding: 10px 12px;
  text-align: left;
  background: #fffaf5;
  border: 1px solid #f0e4d8;
  border-radius: 12px;
  cursor: pointer;
}

.alert strong,
.alert em {
  grid-column: 1 / -1;
}

.alert em,
.alert-type {
  color: #6d655c;
  font-style: normal;
  font-size: 12px;
}

.subscribe {
  display: flex;
  gap: 32px;
}

.subscribe span {
  display: block;
  color: #6d655c;
  font-size: 12px;
}

.subscribe strong {
  font-size: 28px;
}

.pushes {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.pushes li {
  display: grid;
  grid-template-columns: 160px 1fr auto;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid #f0f0f0;
}

:deep(.ant-table-row) {
  cursor: pointer;
}

@media (max-width: 1200px) {
  .metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .metrics,
  .pushes li {
    grid-template-columns: 1fr;
  }

  h1 {
    font-size: 22px;
  }
}
</style>
