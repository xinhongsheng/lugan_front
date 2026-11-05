<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { listMySkus, updateSafetyStock, updateStock } from '@/api/productSkuController'
import { SHELF_STATUS_MAP } from '@/constants/product'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const saving = ref('')
const rows = ref<API.MerchantSkuVO[]>([])
const stocks = ref<Record<string, number>>({})
const safeties = ref<Record<string, number>>({})
const filter = reactive({ keyword: '', alertOnly: false })

const alertCount = computed(() => rows.value.filter((item) => item.warnFlag === 1).length)
const finding = computed(() =>
  alertCount.value === 0
    ? '所有规格可售都高于安全库存。可售 = 在库 − 锁定，不含预售限量。'
    : `${alertCount.value} 个规格落到了安全库存以下，建议补货或调低安全库存。`,
)

const visibleRows = computed(() =>
  rows.value
    .filter((item) => {
      if (filter.alertOnly && item.warnFlag !== 1) {
        return false
      }
      if (!filter.keyword) {
        return true
      }
      const text = `${item.productName || ''} ${item.skuName || ''}`.toLowerCase()
      return text.includes(filter.keyword.toLowerCase())
    })
    .slice()
    .sort((left, right) => (right.warnFlag ?? 0) - (left.warnFlag ?? 0) || (left.id || '').localeCompare(right.id || '')),
)

function shelfText(value?: number) {
  if (value === undefined || value === null) {
    return '—'
  }
  return SHELF_STATUS_MAP[value as keyof typeof SHELF_STATUS_MAP] || String(value)
}

async function load() {
  loading.value = true
  try {
    const response = await listMySkus()
    if (response.data.code !== 0) {
      message.error(response.data.message || '规格加载失败')
      return
    }
    rows.value = response.data.data ?? []
    const stockDraft: Record<string, number> = {}
    const safetyDraft: Record<string, number> = {}
    for (const item of rows.value) {
      if (item.id) {
        stockDraft[item.id] = item.stock ?? 0
        safetyDraft[item.id] = item.safetyStock ?? 0
      }
    }
    stocks.value = stockDraft
    safeties.value = safetyDraft
  } finally {
    loading.value = false
  }
}

async function saveStock(record: API.MerchantSkuVO) {
  if (!record.id) {
    return
  }
  saving.value = record.id
  try {
    const response = await updateStock({ skuId: record.id, stock: stocks.value[record.id] })
    if (response.data.code !== 0) {
      message.error(response.data.message || '库存更新失败')
      return
    }
    message.success('现货库存已更新')
    await load()
  } finally {
    saving.value = ''
  }
}

async function saveSafety(record: API.MerchantSkuVO) {
  if (!record.id) {
    return
  }
  saving.value = record.id
  try {
    const response = await updateSafetyStock({ skuId: record.id, safetyStock: safeties.value[record.id] })
    if (response.data.code !== 0) {
      message.error(response.data.message || '安全库存保存失败')
      return
    }
    message.success('安全库存已更新')
    await load()
  } finally {
    saving.value = ''
  }
}

function reset() {
  filter.keyword = ''
  filter.alertOnly = false
}

onMounted(load)
</script>

<template>
  <div id="merchant-stock-page">
    <MerchantGate>
      <MerchantPageHead title="现货库存" :finding="finding">
        <template #actions>
          <button type="button" class="desk-btn" :class="{ primary: !filter.alertOnly }" @click="filter.alertOnly = !filter.alertOnly">
            {{ filter.alertOnly ? '查看全部' : '只看预警' }}
          </button>
        </template>
      </MerchantPageHead>

      <div class="desk-page">
        <form class="desk-card desk-filters" @submit.prevent>
          <label class="desk-field">
            <span>品名 / 规格</span>
            <input v-model.trim="filter.keyword" placeholder="输入关键字" />
          </label>
          <label class="desk-field">
            <span>预警</span>
            <select v-model="filter.alertOnly">
              <option :value="false">全部</option>
              <option :value="true">只看不足</option>
            </select>
          </label>
          <div class="desk-filter-actions">
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <section class="desk-card">
          <div class="desk-card-h">
            <h2>规格库存</h2>
            <span class="desk-hint">共 {{ visibleRows.length }} 个规格，{{ alertCount }} 个不足</span>
          </div>
          <div class="desk-table-scroll">
            <table class="desk-table">
              <thead>
                <tr>
                  <th>商品</th>
                  <th class="num">在库</th>
                  <th class="num">锁定</th>
                  <th class="num">可售</th>
                  <th class="num">安全库存</th>
                  <th>预警</th>
                  <th>批次</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="visibleRows.length === 0">
                  <td class="desk-empty" colspan="8">{{ loading ? '加载中…' : '没有符合条件的规格。' }}</td>
                </tr>
                <tr v-for="row in visibleRows" :key="row.id">
                  <td class="desk-name">
                    <b>{{ row.productName || '—' }}</b>
                    <span>{{ row.skuName || '默认规格' }} · {{ shelfText(row.shelfStatus) }}</span>
                  </td>
                  <td class="num">
                    <input v-model.number="stocks[row.id || '']" class="cell-input" type="number" min="0" step="1" />
                  </td>
                  <td class="num">{{ row.lockedStock ?? 0 }}</td>
                  <td class="num" :class="{ 'desk-bad-num': row.warnFlag === 1 }">{{ row.availableStock ?? 0 }}</td>
                  <td class="num">
                    <input v-model.number="safeties[row.id || '']" class="cell-input" type="number" min="0" step="1" />
                  </td>
                  <td>
                    <MerchantPill :text="row.warnFlag === 1 ? '不足' : '正常'" :tone="row.warnFlag === 1 ? 'bad' : 'ok'" />
                  </td>
                  <td class="desk-mono">{{ row.batchNo || '—' }}</td>
                  <td class="ops">
                    <button type="button" class="desk-btn text" :disabled="saving === row.id" @click="saveStock(row)">存库存</button>
                    <button type="button" class="desk-btn text" :disabled="saving === row.id" @click="saveSafety(row)">存安全线</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="desk-hint">这里只改现货库存与安全库存，不会改预售批次的限量，也不会改商品审核状态。</p>
        </section>
      </div>
    </MerchantGate>
  </div>
</template>

<style scoped>
.cell-input {
  width: 86px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--desk-control);
  border-radius: 2px;
  font-family: var(--desk-mono);
  font-size: 13px;
  text-align: right;
}

.ops {
  white-space: nowrap;
}
</style>
