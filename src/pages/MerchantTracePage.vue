<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import {
  addMyBatch,
  addMyCodes,
  appendMyNodes,
  getMyBatchDetail,
  listMyBatch,
  submitBatch,
} from '@/api/traceBatchController'
import { listMyProduct } from '@/api/productController'
import { listMySkus } from '@/api/productSkuController'
import { AUDIT_STATUS_MAP, AUDIT_STATUS_OPTIONS } from '@/constants/product'
import { TRACE_NODE_OPTIONS } from '@/constants/trace'
import { dayText, minuteText } from '@/utils/merchantFormat'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPager from '@/components/MerchantPager.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const saving = ref('')
const rows = ref<API.TraceBatch[]>([])
const detail = ref<API.MerchantBatchDetailVO>()
const products = ref<API.Product[]>([])
const skus = ref<API.MerchantSkuVO[]>([])
const total = ref(0)
const query = reactive<API.PageRequest>({ current: 1, pageSize: 8 })
const filter = reactive({ keyword: '', auditStatus: '' })
const creating = ref(false)
const selectedId = ref<string>()
const batchForm = reactive<API.TraceBatchAddRequest>({
  productId: undefined,
  batchNo: '',
  originPlace: '永春达埔',
  originAreaCode: 'DAPU',
  pickDate: '',
})
const nodeForm = reactive({ nodeType: 'pick', note: '', skuId: '', quantity: 1, maxScanCount: undefined as number | undefined })

const AREAS = ['DAPU', 'PENGHU', 'HUSHAN']
const AREA_NAME: Record<string, string> = { DAPU: '达埔', PENGHU: '蓬壶', HUSHAN: '岵山' }

const finding = computed(() => {
  const draft = rows.value.filter((item) => item.auditStatus === 'draft').length
  const pending = rows.value.filter((item) => item.auditStatus === 'pending').length
  if (draft === 0 && pending === 0) {
    return '一批一档。采摘、质检、入库只追加，不改已发出的码。'
  }
  return `${draft} 个批次还是草稿，${pending} 个在审核中。待审批次不能改资料。`
})

const batchProducts = computed(() =>
  products.value.filter((item) => item.shelfStatus !== undefined && item.auditStatus === 'passed'),
)

const batchSkus = computed(() => skus.value.filter((item) => item.priceMode !== 'jin' && item.productId === detail.value?.productId))

const lockedForEdit = computed(() => detail.value?.auditStatus === 'pending')

function auditText(value?: string) {
  return value ? AUDIT_STATUS_MAP[value as keyof typeof AUDIT_STATUS_MAP] || value : '待提交'
}

function areaName(code?: string) {
  return AREA_NAME[code || ''] || code || '—'
}

async function loadMeta() {
  const [productResponse, skuResponse] = await Promise.all([
    listMyProduct({ current: 1, pageSize: 50 }).catch(() => undefined),
    listMySkus().catch(() => undefined),
  ])
  products.value = productResponse?.data.code === 0 ? productResponse.data.data?.list ?? [] : []
  skus.value = skuResponse?.data.code === 0 ? skuResponse.data.data ?? [] : []
  if (!batchForm.productId && batchProducts.value.length > 0) {
    batchForm.productId = batchProducts.value[0].id
  }
}

async function load() {
  loading.value = true
  try {
    const response = await listMyBatch({ current: query.current, pageSize: query.pageSize })
    if (response.data.code !== 0) {
      message.error(response.data.message || '批次加载失败')
      return
    }
    rows.value = response.data.data?.list ?? []
    total.value = Number(response.data.data?.total ?? 0)
    if (!rows.value.some((item) => item.id === selectedId.value)) {
      selectedId.value = rows.value[0]?.id
    }
    await loadDetail()
  } finally {
    loading.value = false
  }
}

async function loadDetail() {
  if (!selectedId.value) {
    detail.value = undefined
    return
  }
  const response = await getMyBatchDetail({ id: selectedId.value })
  detail.value = response.data.code === 0 ? response.data.data : undefined
  const sku = batchSkus.value[0]?.id
  if (sku) {
    nodeForm.skuId = sku
  }
}

const visibleRows = computed(() =>
  rows.value.filter((item) => {
    if (filter.keyword && !(item.batchNo || '').includes(filter.keyword) && !(item.plotName || '').includes(filter.keyword)) {
      return false
    }
    if (filter.auditStatus && item.auditStatus !== filter.auditStatus) {
      return false
    }
    return true
  }),
)

function select(record: API.TraceBatch) {
  selectedId.value = record.id
  loadDetail()
}

function changePage(page: number) {
  query.current = page
  load()
}

function reset() {
  filter.keyword = ''
  filter.auditStatus = ''
}

async function createBatch() {
  if (!batchForm.productId || !(batchForm.batchNo || '').trim()) {
    message.warning('请选择商品并填写批次号')
    return
  }
  saving.value = 'create'
  try {
    const response = await addMyBatch(batchForm)
    if (response.data.code !== 0) {
      message.error(response.data.message || '建档失败')
      return
    }
    message.success('草稿批次已创建')
    creating.value = false
    batchForm.batchNo = ''
    selectedId.value = response.data.data
    await load()
  } finally {
    saving.value = ''
  }
}

async function makeCodes() {
  if (!detail.value?.id) {
    return
  }
  if (!nodeForm.skuId) {
    message.warning('请选择要赋码的规格')
    return
  }
  saving.value = 'code'
  try {
    const response = await addMyCodes({
      batchId: detail.value.id,
      skuId: nodeForm.skuId,
      quantity: nodeForm.quantity,
      maxScanCount: nodeForm.maxScanCount,
    })
    if (response.data.code !== 0) {
      message.error(response.data.message || '生成溯源码失败')
      return
    }
    message.success('已生成溯源码')
    await load()
  } finally {
    saving.value = ''
  }
}

async function appendNode() {
  if (!detail.value?.id) {
    return
  }
  saving.value = 'node'
  try {
    const response = await appendMyNodes({
      batchId: detail.value.id,
      nodeType: nodeForm.nodeType,
      note: nodeForm.note || undefined,
    })
    if (response.data.code !== 0) {
      message.error(response.data.message || '追加节点失败')
      return
    }
    message.success(`已给 ${response.data.data ?? 0} 个码追加节点`)
    await load()
  } finally {
    saving.value = ''
  }
}

async function submitAudit() {
  if (!detail.value?.id) {
    return
  }
  saving.value = 'submit'
  try {
    const response = await submitBatch({ id: detail.value.id })
    if (response.data.code !== 0) {
      message.error(response.data.message || '提交失败')
      return
    }
    message.success('已提交审核')
    await load()
  } finally {
    saving.value = ''
  }
}

watch(
  () => batchForm.productId,
  () => {
    const first = batchSkus.value[0]?.id
    if (first) {
      nodeForm.skuId = first
    }
  },
)

onMounted(async () => {
  await loadMeta()
  await load()
})
</script>

<template>
  <div id="merchant-trace-page">
    <MerchantGate>
      <MerchantPageHead title="溯源建档" :finding="finding">
        <template #actions>
          <button type="button" class="desk-btn primary" @click="creating = !creating">{{ creating ? '收起' : '新建批次' }}</button>
        </template>
      </MerchantPageHead>

      <div class="desk-page">
        <section v-if="creating" class="desk-card">
          <h2>新建批次</h2>
          <form class="desk-form-grid create-form" @submit.prevent="createBatch">
            <label class="desk-field">
              <span>商品</span>
              <select v-model="batchForm.productId">
                <option value="" disabled>选择已通过审核的商品</option>
                <option v-for="item in batchProducts" :key="item.id" :value="item.id">{{ item.name }}</option>
              </select>
            </label>
            <label class="desk-field">
              <span>批次号</span>
              <input v-model.trim="batchForm.batchNo" maxlength="32" placeholder="如 YC202611-DAPU-030" />
            </label>
            <label class="desk-field">
              <span>地块</span>
              <input v-model.trim="batchForm.plotName" maxlength="64" placeholder="如 岩峰 3 号园" />
            </label>
            <label class="desk-field">
              <span>采摘日</span>
              <input v-model.trim="batchForm.pickDate" maxlength="32" placeholder="2026-11-12" />
            </label>
            <label class="desk-field">
              <span>授权产区</span>
              <select v-model="batchForm.originAreaCode">
                <option v-for="item in AREAS" :key="item" :value="item">{{ areaName(item) }}</option>
              </select>
            </label>
            <label class="desk-field">
              <span>产地</span>
              <input v-model.trim="batchForm.originPlace" maxlength="64" />
            </label>
            <div class="desk-span-2 desk-actions">
              <button type="submit" class="desk-btn primary" :disabled="saving === 'create'">保存草稿</button>
              <button type="button" class="desk-btn" @click="creating = false">取消</button>
            </div>
          </form>
        </section>

        <form class="desk-card desk-filters" @submit.prevent>
          <label class="desk-field">
            <span>批次 / 地块</span>
            <input v-model.trim="filter.keyword" placeholder="本页内筛选" />
          </label>
          <label class="desk-field">
            <span>审核</span>
            <select v-model="filter.auditStatus">
              <option value="">全部</option>
              <option v-for="item in AUDIT_STATUS_OPTIONS" :key="item.value" :value="item.value">{{ item.label }}</option>
            </select>
          </label>
          <div class="desk-filter-actions">
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <div class="desk-split">
          <section class="desk-card">
            <div class="desk-card-h">
              <h2>采摘批次</h2>
              <span class="desk-hint">共 {{ total }} 批</span>
            </div>
            <div class="desk-table-scroll">
              <table class="desk-table">
                <thead>
                  <tr>
                    <th>批次</th>
                    <th>地块</th>
                    <th>采摘日</th>
                    <th>等级</th>
                    <th class="num">采摘日</th>
                    <th>审核</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="visibleRows.length === 0">
                    <td class="desk-empty" colspan="5">{{ loading ? '加载中…' : '没有符合条件的批次。' }}</td>
                  </tr>
                  <tr
                    v-for="row in visibleRows"
                    :key="row.id"
                    class="pick"
                    :class="{ selected: row.id === selectedId }"
                    @click="select(row)"
                  >
                    <td class="desk-mono">{{ row.batchNo || '—' }}</td>
                    <td>{{ row.plotName || '—' }}</td>
                    <td>{{ dayText(row.pickDate) }}</td>
                    <td>{{ row.grade || '—' }}</td>
                    <td><MerchantPill :text="auditText(row.auditStatus)" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <MerchantPager :total="total" :current="query.current || 1" :page-size="query.pageSize || 8" @change="changePage" />
          </section>

          <section class="desk-card">
            <template v-if="detail">
              <div class="desk-card-h">
                <h2>批次档案</h2>
                <MerchantPill :text="auditText(detail.auditStatus)" />
              </div>
              <span class="desk-slip lg">
                <i>一果一码批次</i>
                <b>{{ detail.batchNo }}</b>
              </span>
              <div class="desk-kv"><span>商品</span><b>{{ detail.productName || '—' }}</b></div>
              <div class="desk-kv"><span>地块</span><b>{{ detail.plotName || '—' }}</b></div>
              <div class="desk-kv"><span>产地</span><b>{{ detail.originPlace || '—' }}</b></div>
              <div class="desk-kv"><span>产区</span><b>{{ areaName(detail.originAreaCode) }}</b></div>
              <div class="desk-kv"><span>采摘日</span><b>{{ dayText(detail.pickDate) }}</b></div>
              <div class="desk-kv"><span>等级</span><b>{{ detail.grade || '—' }}</b></div>
              <div class="desk-kv"><span>已赋码</span><b class="desk-mono">{{ detail.codeCount ?? 0 }} 个（激活 {{ detail.activeCodeCount ?? 0 }}）</b></div>
              <p v-if="detail.auditNote" class="desk-err">{{ detail.auditNote }}</p>

              <h3>农事与质检</h3>
              <ol v-if="detail.nodeList?.length" class="desk-tl">
                <li
                  v-for="(node, index) in detail.nodeList"
                  :key="`${node.nodeType}-${node.operateTime}-${index}`"
                  :class="{ current: index === (detail.nodeList?.length ?? 0) - 1 }"
                >
                  <i class="dot" />
                  <b>{{ node.nodeName || node.nodeType }}</b>
                  <time>{{ node.operateTime }}</time>
                  <p>{{ node.note || '无说明' }}（{{ node.codeCount ?? 0 }} 个码）</p>
                </li>
              </ol>
              <p v-else class="desk-dash">还没有追加节点。</p>

              <h3>最近赋码</h3>
              <div v-if="detail.sampleCodes?.length" class="desk-codes">
                <span v-for="code in detail.sampleCodes" :key="code" class="desk-slip">
                  <i>一果一码</i>
                  <b>{{ code }}</b>
                </span>
              </div>
              <p v-else class="desk-dash">尚未赋码</p>

              <template v-if="!lockedForEdit">
                <h3>赋码</h3>
                <div class="node-grid">
                  <label class="desk-field">
                    <span>规格</span>
                    <select v-model="nodeForm.skuId">
                      <option value="" disabled>选择规格</option>
                      <option v-for="item in batchSkus" :key="item.id" :value="item.id">{{ item.skuName }}</option>
                    </select>
                  </label>
                  <label class="desk-field">
                    <span>数量</span>
                    <input v-model.number="nodeForm.quantity" type="number" min="1" max="500" step="1" />
                  </label>
                </div>
                <div class="desk-actions">
                  <button type="button" class="desk-btn" :disabled="saving === 'code'" @click="makeCodes">生成溯源码</button>
                </div>

                <h3>追加节点</h3>
                <div class="node-grid">
                  <label class="desk-field">
                    <span>节点</span>
                    <select v-model="nodeForm.nodeType">
                      <option v-for="item in TRACE_NODE_OPTIONS.filter((node) => node.value !== 'outbound' && node.value !== 'correct')" :key="item.value" :value="item.value">
                        {{ item.label }}
                      </option>
                    </select>
                  </label>
                  <label class="desk-field">
                    <span>说明</span>
                    <input v-model.trim="nodeForm.note" maxlength="200" placeholder="如 露水干后开剪" />
                  </label>
                </div>
                <div class="desk-actions">
                  <button type="button" class="desk-btn" :disabled="saving === 'node'" @click="appendNode">追加到本批全部码</button>
                  <button type="button" class="desk-btn primary" :disabled="saving === 'submit'" @click="submitAudit">提交审核</button>
                </div>
                <p class="desk-hint">提交后平台按序校验采摘、质检、入库与哈希，通过后才激活溯源码。</p>
              </template>
              <p v-else class="desk-hint">待审中不能改资料或追加节点。</p>
            </template>
            <div v-else class="desk-empty">选择左侧批次，查看产地、农事和质检。</div>
          </section>
        </div>
      </div>
    </MerchantGate>
  </div>
</template>

<style scoped>
.create-form {
  margin-top: 12px;
}

.node-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
  margin-bottom: 4px;
}

@media (max-width: 720px) {
  .node-grid {
    grid-template-columns: 1fr;
  }
}
</style>
