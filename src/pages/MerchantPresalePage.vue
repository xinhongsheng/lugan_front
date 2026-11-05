<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { listMyPresale, adjustPresaleStock } from '@/api/presaleActivityController'
import { listMerchantPresale, shipMerchantPresale } from '@/api/presaleOrderController'
import { PRESALE_ACTIVITY_STATUS_MAP, PRESALE_STATUS_MAP } from '@/constants/presale'
import { downloadCsv } from '@/utils/csvExport'
import { dayText, minuteText, yuan } from '@/utils/merchantFormat'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPager from '@/components/MerchantPager.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const saving = ref('')
const activities = ref<API.PresaleActivityVO[]>([])
const orders = ref<API.PresaleOrderVO[]>([])
const limits = ref<Record<string, number>>({})
const logistics = ref<Record<string, string>>({})
const activityTotal = ref(0)
const orderTotal = ref(0)
const activityQuery = reactive<API.PageRequest>({ current: 1, pageSize: 8 })
const orderQuery = reactive<API.PageRequest>({ current: 1, pageSize: 8 })
const filter = reactive({ title: '', activityStatus: '', orderNo: '', orderStatus: '' })

const finding = computed(() => {
  const waiting = orders.value.filter((item) => item.presaleStatus === 'unshipped').length
  const soldOut = activities.value.filter((item) => (item.remainStock ?? 0) <= 0).length
  if (waiting === 0 && soldOut === 0) {
    return '预售限量与现货库存分开，尾款付清后才能装箱。'
  }
  return `${waiting} 张预售单待发货，${soldOut} 个活动已售罄。`
})

const visibleActivities = computed(() =>
  activities.value.filter((item) => {
    if (filter.title && !(item.title || '').includes(filter.title)) {
      return false
    }
    if (filter.activityStatus && String(item.status ?? '') !== filter.activityStatus) {
      return false
    }
    return true
  }),
)

const visibleOrders = computed(() =>
  orders.value
    .filter((item) => {
      if (filter.orderNo && !(item.orderNo || '').includes(filter.orderNo)) {
        return false
      }
      if (filter.orderStatus && item.presaleStatus !== filter.orderStatus) {
        return false
      }
      return true
    })
    .slice()
    .sort((left, right) => rankOrder(left) - rankOrder(right)),
)

function rankOrder(record: API.PresaleOrderVO) {
  const RANK: Record<string, number> = { unshipped: 0, unpaidBalance: 1, unpaidDeposit: 2, unreceived: 3, uncommented: 4, finished: 5, closed: 6 }
  return RANK[record.presaleStatus || ''] ?? 9
}

function activityStatusText(value?: number) {
  return value === undefined || value === null ? '—' : PRESALE_ACTIVITY_STATUS_MAP[value] || String(value)
}

function orderStatusText(value?: string) {
  return value ? PRESALE_STATUS_MAP[value] || value : '—'
}

function depositText(record: API.PresaleActivityVO) {
  const ratio = Number(record.depositRatio ?? 0) * 100
  return `${ratio.toFixed(0)}% · ${record.depositForfeit === 1 ? '定金不退' : '定金可退'}`
}

function remainText(record: API.PresaleActivityVO) {
  if (record.remainStock !== undefined && record.remainStock !== null) {
    return record.remainStock
  }
  return (record.totalStock ?? 0) - (record.soldStock ?? 0) - (record.lockedStock ?? 0)
}

async function loadActivities() {
  const response = await listMyPresale({ current: activityQuery.current, pageSize: activityQuery.pageSize })
  if (response.data.code !== 0) {
    message.error(response.data.message || '预售活动加载失败')
    return
  }
  activities.value = response.data.data?.list ?? []
  activityTotal.value = Number(response.data.data?.total ?? 0)
  const drafts: Record<string, number> = {}
  for (const item of activities.value) {
    if (item.id) {
      drafts[item.id] = item.totalStock ?? 0
    }
  }
  limits.value = drafts
}

async function loadOrders() {
  const response = await listMerchantPresale({ current: orderQuery.current, pageSize: orderQuery.pageSize })
  if (response.data.code !== 0) {
    message.error(response.data.message || '预售订单加载失败')
    return
  }
  orders.value = response.data.data?.list ?? []
  orderTotal.value = Number(response.data.data?.total ?? 0)
}

async function load() {
  loading.value = true
  try {
    await Promise.all([loadActivities(), loadOrders()])
  } finally {
    loading.value = false
  }
}

async function saveLimit(record: API.PresaleActivityVO) {
  if (!record.id) {
    return
  }
  saving.value = record.id
  try {
    const response = await adjustPresaleStock({ id: record.id, totalStock: limits.value[record.id] })
    if (response.data.code !== 0) {
      message.error(response.data.message || '限量更新失败')
      return
    }
    message.success('预售限量已更新')
    await loadActivities()
  } finally {
    saving.value = ''
  }
}

async function ship(record: API.PresaleOrderVO) {
  if (!record.id) {
    return
  }
  const logisticsNo = (logistics.value[record.id] || '').trim()
  if (!logisticsNo) {
    message.warning('请填写物流单号')
    return
  }
  saving.value = record.id
  try {
    const response = await shipMerchantPresale({ id: record.id, logisticsNo })
    if (response.data.code !== 0) {
      message.error(response.data.message || '发货失败')
      return
    }
    message.success('已发货')
    logistics.value[record.id] = ''
    await loadOrders()
  } finally {
    saving.value = ''
  }
}

function changeActivityPage(page: number) {
  activityQuery.current = page
  loadActivities()
}

function changeOrderPage(page: number) {
  orderQuery.current = page
  loadOrders()
}

function reset() {
  filter.title = ''
  filter.activityStatus = ''
  filter.orderNo = ''
  filter.orderStatus = ''
}

function exportOrders() {
  if (visibleOrders.value.length === 0) {
    message.warning('没有可导出的预售单')
    return
  }
  downloadCsv(
    '预售订单',
    ['单号', '活动', '数量', '定金', '尾款', '状态', '物流单号', '下单时间'],
    visibleOrders.value.map((row) => [
      row.orderNo,
      row.activityTitle,
      row.quantity,
      row.depositAmount,
      row.balanceAmount,
      orderStatusText(row.presaleStatus),
      row.logisticsNo,
      minuteText(row.createTime),
    ]),
  )
}

onMounted(load)
</script>

<template>
  <div id="merchant-presale-page">
    <MerchantGate>
      <MerchantPageHead title="预售供货" :finding="finding">
        <template #actions>
          <button type="button" class="desk-btn" @click="exportOrders">导出预售单</button>
        </template>
      </MerchantPageHead>

      <div class="desk-page">
        <form class="desk-card desk-filters" @submit.prevent>
          <label class="desk-field">
            <span>活动</span>
            <input v-model.trim="filter.title" placeholder="活动标题" />
          </label>
          <label class="desk-field">
            <span>活动状态</span>
            <select v-model="filter.activityStatus">
              <option value="">全部</option>
              <option v-for="(label, key) in PRESALE_ACTIVITY_STATUS_MAP" :key="key" :value="String(key)">{{ label }}</option>
            </select>
          </label>
          <label class="desk-field">
            <span>预售单号</span>
            <input v-model.trim="filter.orderNo" placeholder="单号关键字" />
          </label>
          <label class="desk-field">
            <span>发货状态</span>
            <select v-model="filter.orderStatus">
              <option value="">全部</option>
              <option v-for="(label, key) in PRESALE_STATUS_MAP" :key="key" :value="key">{{ label }}</option>
            </select>
          </label>
          <div class="desk-filter-actions">
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <section class="desk-card">
          <div class="desk-card-h">
            <h2>预售限量</h2>
            <span class="desk-hint">共 {{ activityTotal }} 个活动</span>
          </div>
          <div class="desk-table-scroll">
            <table class="desk-table">
              <thead>
                <tr>
                  <th>活动</th>
                  <th>开园</th>
                  <th>预计发货</th>
                  <th>定金</th>
                  <th class="num">限量</th>
                  <th class="num">已售</th>
                  <th class="num">锁定</th>
                  <th class="num">剩余</th>
                  <th>批次</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="visibleActivities.length === 0">
                  <td class="desk-empty" colspan="10">{{ loading ? '加载中…' : '没有符合条件的预售活动。' }}</td>
                </tr>
                <tr v-for="row in visibleActivities" :key="row.id">
                  <td class="desk-name">
                    <b>{{ row.title || '—' }}</b>
                    <span>{{ row.productName || '商品待填' }}</span>
                  </td>
                  <td>{{ dayText(row.openPickDate) }}</td>
                  <td>{{ dayText(row.expectShipDate) }}</td>
                  <td>{{ depositText(row) }}</td>
                  <td class="num">
                    <span class="limit-cell">
                      <input v-model.number="limits[row.id || '']" class="cell-input" type="number" min="0" step="1" />
                      <button type="button" class="desk-btn text" :disabled="saving === row.id" @click="saveLimit(row)">保存</button>
                    </span>
                  </td>
                  <td class="num">{{ row.soldStock ?? 0 }}</td>
                  <td class="num">{{ row.lockedStock ?? 0 }}</td>
                  <td class="num" :class="{ 'desk-bad-num': remainText(row) <= 0 }">{{ remainText(row) }}</td>
                  <td class="desk-mono">{{ row.batchCode || '—' }}</td>
                  <td><MerchantPill :text="activityStatusText(row.status)" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <MerchantPager
            :total="activityTotal"
            :current="activityQuery.current || 1"
            :page-size="activityQuery.pageSize || 8"
            @change="changeActivityPage"
          />
        </section>

        <section class="desk-card">
          <div class="desk-card-h">
            <h2>预售订单</h2>
            <span class="desk-hint">共 {{ orderTotal }} 单，尾款付清后才能发货</span>
          </div>
          <div class="desk-table-scroll">
            <table class="desk-table">
              <thead>
                <tr>
                  <th>单号</th>
                  <th>活动</th>
                  <th class="num">数量</th>
                  <th class="num">定金</th>
                  <th class="num">尾款</th>
                  <th>状态</th>
                  <th>物流</th>
                  <th class="num">下单</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="visibleOrders.length === 0">
                  <td class="desk-empty" colspan="9">{{ loading ? '加载中…' : '没有符合条件的预售订单。' }}</td>
                </tr>
                <tr v-for="row in visibleOrders" :key="row.id">
                  <td class="desk-mono">{{ row.orderNo || '—' }}</td>
                  <td>{{ row.activityTitle || '—' }}</td>
                  <td class="num">{{ row.quantity ?? 0 }}</td>
                  <td class="num">{{ yuan(row.depositAmount) }}</td>
                  <td class="num">{{ yuan(row.balanceAmount) }}</td>
                  <td><MerchantPill :text="orderStatusText(row.presaleStatus)" /></td>
                  <td>
                    <b v-if="row.logisticsNo" class="desk-mono">{{ row.logisticsNo }}</b>
                    <span v-else class="desk-dash">—</span>
                  </td>
                  <td class="desk-when">{{ minuteText(row.createTime) }}</td>
                  <td class="ops">
                    <template v-if="row.presaleStatus === 'unshipped'">
                      <input v-model.trim="logistics[row.id || '']" class="cell-input logistics" maxlength="64" placeholder="物流单号" />
                      <button type="button" class="desk-btn sm primary" :disabled="saving === row.id" @click="ship(row)">发货</button>
                    </template>
                    <span v-else class="desk-dash">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <MerchantPager :total="orderTotal" :current="orderQuery.current || 1" :page-size="orderQuery.pageSize || 8" @change="changeOrderPage" />
        </section>
      </div>
    </MerchantGate>
  </div>
</template>

<style scoped>
.cell-input {
  width: 76px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--desk-control);
  border-radius: 2px;
  font-family: var(--desk-mono);
  font-size: 13px;
  text-align: right;
}

.cell-input.logistics {
  width: 130px;
  text-align: left;
}

.limit-cell {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.ops {
  white-space: nowrap;
}
</style>
