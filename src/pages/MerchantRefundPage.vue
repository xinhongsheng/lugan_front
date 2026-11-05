<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { handleRefund, listMerchantRefund } from '@/api/refundController'
import { REFUND_STATUS_MAP, REFUND_STATUS_OPTIONS } from '@/constants/order'
import { fileUrl } from '@/utils/fileUrl'
import { minuteText, splitUrls, yuan } from '@/utils/merchantFormat'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPager from '@/components/MerchantPager.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const saving = ref(false)
const rows = ref<API.RefundOrderVO[]>([])
const total = ref(0)
const query = reactive<API.RefundOrderQueryRequest>({ current: 1, pageSize: 10 })
const filter = reactive({ refundNo: '', orderNo: '', refundStatus: '' })
const selectedId = ref<string>()
const remark = ref('')

const RANK: Record<string, number> = { applying: 0, approved: 1, rejected: 2 }

const finding = computed(() => {
  const pending = rows.value.filter((item) => item.refundStatus === 'applying').length
  return pending === 0 ? '这一页没有待审核的退款。' : `${pending} 笔退款等着核对凭证。`
})

const visibleRows = computed(() =>
  rows.value
    .filter((item) => {
      if (filter.refundNo && !(item.refundNo || '').includes(filter.refundNo)) {
        return false
      }
      if (filter.orderNo && !(item.orderNo || '').includes(filter.orderNo)) {
        return false
      }
      if (filter.refundStatus && item.refundStatus !== filter.refundStatus) {
        return false
      }
      return true
    })
    .slice()
    .sort((left, right) => (RANK[left.refundStatus || ''] ?? 9) - (RANK[right.refundStatus || ''] ?? 9)),
)

const current = computed(() => visibleRows.value.find((item) => item.id === selectedId.value))
const applying = computed(() => current.value?.refundStatus === 'applying')
const vouchers = computed(() => splitUrls(current.value?.evidenceUrls))

function statusText(value?: string) {
  return value ? REFUND_STATUS_MAP[value] || value : '—'
}

async function load() {
  loading.value = true
  try {
    const response = await listMerchantRefund({
      current: query.current,
      pageSize: query.pageSize,
      refundStatus: filter.refundStatus || undefined,
      orderNo: filter.orderNo || undefined,
    })
    if (response.data.code !== 0) {
      message.error(response.data.message || '退款单加载失败')
      return
    }
    rows.value = response.data.data?.list ?? []
    total.value = Number(response.data.data?.total ?? 0)
    if (!rows.value.some((item) => item.id === selectedId.value)) {
      selectedId.value = rows.value[0]?.id
    }
    syncRemark()
  } finally {
    loading.value = false
  }
}

function syncRemark() {
  remark.value = current.value?.auditRemark || ''
}

function select(record: API.RefundOrderVO) {
  selectedId.value = record.id
  syncRemark()
}

function reset() {
  filter.refundNo = ''
  filter.orderNo = ''
  filter.refundStatus = ''
  query.current = 1
  load()
}

function changePage(page: number) {
  query.current = page
  load()
}

async function decide(pass: boolean) {
  const record = current.value
  if (!record?.id) {
    return
  }
  if (!remark.value.trim()) {
    message.warning('请填写审核说明')
    return
  }
  saving.value = true
  try {
    const response = await handleRefund({ refundId: record.id, pass, auditRemark: remark.value.trim() })
    if (response.data.code !== 0) {
      message.error(response.data.message || '处理失败')
      return
    }
    message.success(pass ? '已同意退款' : '已拒绝退款')
    await load()
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div id="merchant-refund-page">
    <MerchantGate>
      <MerchantPageHead title="退款处理" :finding="finding" />

      <div class="desk-page">
        <form class="desk-card desk-filters" @submit.prevent="load">
          <label class="desk-field">
            <span>退款单号</span>
            <input v-model.trim="filter.refundNo" placeholder="本页内筛选" />
          </label>
          <label class="desk-field">
            <span>订单号</span>
            <input v-model.trim="filter.orderNo" placeholder="服务端按订单号筛选" />
          </label>
          <label class="desk-field">
            <span>状态</span>
            <select v-model="filter.refundStatus">
              <option value="">全部</option>
              <option v-for="item in REFUND_STATUS_OPTIONS" :key="item.value" :value="item.value">{{ item.label }}</option>
            </select>
          </label>
          <div class="desk-filter-actions">
            <button type="submit" class="desk-btn primary">查询</button>
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <div class="desk-split">
          <section class="desk-card">
            <div class="desk-card-h">
              <h2>退款单</h2>
              <span class="desk-hint">共 {{ total }} 笔</span>
            </div>
            <div class="desk-table-scroll">
              <table class="desk-table">
                <thead>
                  <tr>
                    <th>退款单号</th>
                    <th>订单号</th>
                    <th>买家</th>
                    <th class="num">金额</th>
                    <th>原因</th>
                    <th>状态</th>
                    <th class="num">申请时间</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="visibleRows.length === 0">
                    <td class="desk-empty" colspan="7">{{ loading ? '加载中…' : '没有符合条件的退款单。' }}</td>
                  </tr>
                  <tr
                    v-for="row in visibleRows"
                    :key="row.id"
                    class="pick"
                    :class="{ selected: row.id === selectedId }"
                    @click="select(row)"
                  >
                    <td class="desk-mono">{{ row.refundNo || '—' }}</td>
                    <td class="desk-mono">{{ row.orderNo || '—' }}</td>
                    <td>{{ row.userName || '—' }}</td>
                    <td class="num">{{ yuan(row.refundAmount) }}</td>
                    <td>{{ row.refundReason || '—' }}</td>
                    <td><MerchantPill :text="statusText(row.refundStatus)" /></td>
                    <td class="desk-when">{{ minuteText(row.createTime) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <MerchantPager :total="total" :current="query.current || 1" :page-size="query.pageSize || 10" @change="changePage" />
          </section>

          <section class="desk-card">
            <template v-if="current">
              <div class="desk-card-h">
                <h2>凭证审核</h2>
                <MerchantPill :text="statusText(current.refundStatus)" />
              </div>
              <div class="desk-kv"><span>退款单</span><b class="desk-mono">{{ current.refundNo }}</b></div>
              <div class="desk-kv"><span>关联订单</span><b class="desk-mono">{{ current.orderNo || '—' }}</b></div>
              <div class="desk-kv"><span>买家</span><b>{{ current.userName || '—' }}</b></div>
              <div class="desk-kv"><span>金额</span><b class="desk-num">{{ yuan(current.refundAmount) }}</b></div>
              <div class="desk-kv"><span>原因</span><b>{{ current.refundReason || '—' }}</b></div>
              <h3>凭证</h3>
              <div v-if="vouchers.length" class="desk-vouchers">
                <figure v-for="(url, index) in vouchers" :key="url" class="desk-voucher">
                  <img :src="fileUrl(url)" :alt="`凭证 ${index + 1}`" />
                  <figcaption>凭证 {{ index + 1 }}</figcaption>
                </figure>
              </div>
              <p v-else class="desk-dash">买家没有上传凭证</p>
              <label class="desk-field review-field">
                <span>审核说明</span>
                <textarea v-model="remark" :disabled="!applying" maxlength="200" placeholder="填写同意或拒绝的理由" />
              </label>
              <div class="desk-actions">
                <button type="button" class="desk-btn primary" :disabled="!applying || saving" @click="decide(true)">同意退款</button>
                <button type="button" class="desk-btn danger" :disabled="!applying || saving" @click="decide(false)">拒绝</button>
              </div>
              <p v-if="current.auditRemark && !applying" class="desk-hint">审核说明：{{ current.auditRemark }}</p>
              <p v-if="current.auditTime" class="desk-hint">处理时间：{{ minuteText(current.auditTime) }}</p>
            </template>
            <div v-else class="desk-empty">选择一笔退款，核对凭证后再同意或拒绝。</div>
          </section>
        </div>
      </div>
    </MerchantGate>
  </div>
</template>

<style scoped>
.review-field {
  margin-top: 12px;
  min-width: 0;
}
</style>
