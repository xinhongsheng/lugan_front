<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { listMerchantOrder, shipOrder, shipSheet } from '@/api/tradeOrderController'
import { ORDER_STATUS_MAP, ORDER_STATUS_OPTIONS } from '@/constants/order'
import { downloadCsv } from '@/utils/csvExport'
import { firstItem, itemSummary, minuteText, yuan } from '@/utils/merchantFormat'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPager from '@/components/MerchantPager.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const shipping = ref(false)
const rows = ref<API.MerchantOrderVO[]>([])
const total = ref(0)
const query = reactive<API.PageRequest>({ current: 1, pageSize: 10 })
const filter = reactive({ orderNo: '', status: '', receiver: '' })
const drawer = reactive<{ open: boolean; record?: API.MerchantOrderVO; logisticsNo: string }>({
  open: false,
  record: undefined,
  logisticsNo: '',
})

const finding = computed(() => {
  const waiting = rows.value.filter((item) => item.orderStatus === 'unshipped').length
  if (waiting === 0) {
    return '这一页没有待装箱的现货单。'
  }
  return `${waiting} 单待装箱，填好物流单号才算发货完成。`
})

function statusText(value?: string) {
  return value ? ORDER_STATUS_MAP[value as keyof typeof ORDER_STATUS_MAP] || value : '—'
}

function receiverText(record: API.MerchantOrderVO) {
  const address = `${record.province || ''}${record.city || ''}${record.district || ''}${record.detailAddress || ''}`
  return address || '—'
}

function match(record: API.MerchantOrderVO) {
  if (filter.orderNo && !(record.orderNo || '').includes(filter.orderNo)) {
    return false
  }
  if (filter.status && record.orderStatus !== filter.status) {
    return false
  }
  if (filter.receiver) {
    const text = `${record.receiverName || ''}${record.receiverPhone || ''}`
    if (!text.includes(filter.receiver)) {
      return false
    }
  }
  return true
}

const visibleRows = computed(() => rows.value.filter(match).slice().sort(rankOrder))

function rankOrder(left: API.MerchantOrderVO, right: API.MerchantOrderVO) {
  const RANK: Record<string, number> = { unshipped: 0, unpaid: 1, unreceived: 2, uncommented: 3, finished: 4, cancelled: 5 }
  const diff = (RANK[left.orderStatus || ''] ?? 9) - (RANK[right.orderStatus || ''] ?? 9)
  if (diff !== 0) {
    return diff
  }
  return (right.createTime || '').localeCompare(left.createTime || '')
}

async function load() {
  loading.value = true
  try {
    const response = await listMerchantOrder({ current: query.current, pageSize: query.pageSize })
    if (response.data.code !== 0) {
      message.error(response.data.message || '订单加载失败')
      return
    }
    rows.value = response.data.data?.list ?? []
    total.value = Number(response.data.data?.total ?? 0)
  } finally {
    loading.value = false
  }
}

function reset() {
  filter.orderNo = ''
  filter.status = ''
  filter.receiver = ''
}

function changePage(page: number) {
  query.current = page
  load()
}

function openShip(record: API.MerchantOrderVO) {
  drawer.open = true
  drawer.record = record
  drawer.logisticsNo = record.logisticsNo || ''
}

function closeDrawer() {
  drawer.open = false
  drawer.record = undefined
  drawer.logisticsNo = ''
}

async function confirmShip() {
  const record = drawer.record
  if (!record?.id) {
    return
  }
  if (!drawer.logisticsNo.trim()) {
    message.warning('请填写物流单号')
    return
  }
  shipping.value = true
  try {
    const response = await shipOrder({ id: record.id, logisticsNo: drawer.logisticsNo.trim() })
    if (response.data.code !== 0) {
      message.error(response.data.message || '发货失败')
      return
    }
    message.success('已发货')
    closeDrawer()
    await load()
  } finally {
    shipping.value = false
  }
}

async function printSheet(record: API.MerchantOrderVO) {
  if (!record.id) {
    return
  }
  const response = await shipSheet({ id: record.id })
  if (response.data.code !== 0 || !response.data.data) {
    message.error(response.data.message || '发货单加载失败')
    return
  }
  const detail = response.data.data
  const lines = (detail.itemList ?? []).map((item) => `${item.productName || ''} ${item.skuName || ''} × ${item.quantity ?? 0}`)
  const text = [
    '岩峰林记 · 装箱单',
    `订单号：${detail.orderNo || ''}`,
    `收货人：${detail.receiverName || ''} ${detail.receiverPhone || ''}`,
    `地址：${detail.province || ''}${detail.city || ''}${detail.district || ''}${detail.detailAddress || ''}`,
    `商品：${lines.join('；') || '—'}`,
    `实付：${detail.payAmount ?? ''} 元`,
  ].join('\n')
  const win = window.open('', '_blank', 'width=520,height=640')
  if (!win) {
    message.warning('浏览器拦截了新窗口，请允许弹窗后重试')
    return
  }
  win.document.write(`<pre style="font:14px/1.7 'PingFang SC',sans-serif;padding:24px;white-space:pre-wrap">${text}</pre>`)
  win.document.close()
  win.focus()
  win.print()
}

function exportRows() {
  if (visibleRows.value.length === 0) {
    message.warning('没有可导出的订单')
    return
  }
  downloadCsv(
    '现货订单',
    ['订单号', '商品', '数量', '实付', '收货人', '电话', '地址', '物流单号', '状态', '下单时间'],
    visibleRows.value.map((row) => {
      const item = firstItem(row.itemList)
      return [
        row.orderNo,
        item?.productName,
        item?.quantity,
        row.payAmount,
        row.receiverName,
        row.receiverPhone,
        receiverText(row),
        row.logisticsNo,
        statusText(row.orderStatus),
        minuteText(row.createTime),
      ]
    }),
  )
}

onMounted(load)
</script>

<template>
  <div id="merchant-order-page">
    <MerchantGate>
      <MerchantPageHead title="现货订单" :finding="finding">
        <template #actions>
          <button type="button" class="desk-btn" @click="exportRows">导出本页</button>
        </template>
      </MerchantPageHead>

      <div class="desk-page">
        <form class="desk-card desk-filters" @submit.prevent>
          <label class="desk-field">
            <span>订单号</span>
            <input v-model.trim="filter.orderNo" placeholder="按单号筛选本页" />
          </label>
          <label class="desk-field">
            <span>状态</span>
            <select v-model="filter.status">
              <option value="">全部</option>
              <option v-for="item in ORDER_STATUS_OPTIONS" :key="item.value" :value="item.value">{{ item.label }}</option>
            </select>
          </label>
          <label class="desk-field">
            <span>收货人</span>
            <input v-model.trim="filter.receiver" placeholder="姓名或电话" />
          </label>
          <div class="desk-filter-actions">
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <section class="desk-card">
          <div class="desk-card-h">
            <h2>订单</h2>
            <span class="desk-hint">共 {{ total }} 单</span>
          </div>
          <div class="desk-table-scroll">
            <table class="desk-table">
              <thead>
                <tr>
                  <th>订单号</th>
                  <th>商品</th>
                  <th class="num">实付</th>
                  <th>物流</th>
                  <th>收货</th>
                  <th>状态</th>
                  <th class="num">下单时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="visibleRows.length === 0">
                  <td class="desk-empty" colspan="8">{{ loading ? '加载中…' : '没有符合条件的现货订单。' }}</td>
                </tr>
                <tr v-for="row in visibleRows" :key="row.id">
                  <td class="desk-mono">{{ row.orderNo || '—' }}</td>
                  <td class="desk-name">
                    <b>{{ firstItem(row.itemList)?.productName || '—' }}</b>
                    <span>{{ itemSummary(firstItem(row.itemList)?.skuName, firstItem(row.itemList)?.quantity) }}</span>
                  </td>
                  <td class="num">{{ yuan(row.payAmount) }}</td>
                  <td>
                    <template v-if="row.logisticsNo">
                      <b class="desk-mono">{{ row.logisticsNo }}</b>
                    </template>
                    <span v-else class="desk-dash">—</span>
                  </td>
                  <td class="desk-name">
                    <b>{{ row.receiverName || '—' }}</b>
                    <span>{{ receiverText(row) }}</span>
                  </td>
                  <td><MerchantPill :text="statusText(row.orderStatus)" /></td>
                  <td class="desk-when">{{ minuteText(row.createTime) }}</td>
                  <td>
                    <button
                      type="button"
                      class="desk-btn sm"
                      :class="{ primary: row.orderStatus === 'unshipped' }"
                      @click="openShip(row)"
                    >
                      {{ row.orderStatus === 'unshipped' ? '发货' : '详情' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <MerchantPager :total="total" :current="query.current || 1" :page-size="query.pageSize || 10" @change="changePage" />
        </section>
      </div>

      <div v-if="drawer.open" class="desk-mask" @click.self="closeDrawer">
        <div class="desk-drawer">
          <div class="desk-drawer-h">
            <h2>{{ drawer.record?.orderStatus === 'unshipped' ? '装箱发货' : '订单详情' }}</h2>
            <button type="button" class="desk-btn" @click="closeDrawer">关闭</button>
          </div>
          <template v-if="drawer.record">
            <p class="desk-mono">{{ drawer.record.orderNo }}</p>
            <div class="desk-kv">
              <span>商品</span>
              <b>
                {{ firstItem(drawer.record.itemList)?.productName || '—' }}
                {{ itemSummary(firstItem(drawer.record.itemList)?.skuName, firstItem(drawer.record.itemList)?.quantity) }}
              </b>
            </div>
            <div class="desk-kv"><span>货款</span><b class="desk-mono">{{ yuan(drawer.record.goodsAmount) }}</b></div>
            <div class="desk-kv"><span>运费</span><b class="desk-mono">{{ yuan(drawer.record.freightAmount) }}</b></div>
            <div class="desk-kv"><span>优惠</span><b class="desk-mono">{{ yuan(-(Number(drawer.record.discountAmount) || 0)) }}</b></div>
            <div class="desk-kv"><span>实付</span><b class="desk-mono">{{ yuan(drawer.record.payAmount) }}</b></div>
            <div class="desk-kv"><span>收货人</span><b>{{ drawer.record.receiverName }} {{ drawer.record.receiverPhone }}</b></div>
            <div class="desk-kv"><span>地址</span><b>{{ receiverText(drawer.record) }}</b></div>
            <template v-if="drawer.record.orderStatus === 'unshipped'">
              <h3>发货</h3>
              <label class="desk-field">
                <span>物流单号</span>
                <input v-model.trim="drawer.logisticsNo" maxlength="64" placeholder="填写揽收单号" />
              </label>
              <div class="desk-actions">
                <button type="button" class="desk-btn primary" :disabled="shipping" @click="confirmShip">
                  {{ shipping ? '提交中…' : '确认发货' }}
                </button>
                <button type="button" class="desk-btn" @click="printSheet(drawer.record)">打印装箱单</button>
              </div>
            </template>
            <template v-else>
              <div class="desk-kv"><span>物流单号</span><b>{{ drawer.record.logisticsNo || '—' }}</b></div>
              <div class="desk-actions">
                <button type="button" class="desk-btn" @click="printSheet(drawer.record)">打印装箱单</button>
              </div>
            </template>
          </template>
        </div>
      </div>
    </MerchantGate>
  </div>
</template>
