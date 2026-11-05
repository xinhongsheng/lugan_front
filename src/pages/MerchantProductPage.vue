<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { addMyProduct, listMyProduct, shelfProduct, submitProduct, uploadCover } from '@/api/productController'
import { listMySkus } from '@/api/productSkuController'
import { listMyBatch } from '@/api/traceBatchController'
import { getHomeVo } from '@/api/homeController'
import { AUDIT_STATUS_MAP, AUDIT_STATUS_OPTIONS, SHELF_STATUS_MAP } from '@/constants/product'
import { fileUrl } from '@/utils/fileUrl'
import { dayText, yuan } from '@/utils/merchantFormat'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPager from '@/components/MerchantPager.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const creating = ref(false)
const saving = ref(false)
const rows = ref<API.Product[]>([])
const skuMap = ref<Record<string, API.MerchantSkuVO>>({})
const batches = ref<API.TraceBatch[]>([])
const categories = ref<API.CategoryVO[]>([])
const total = ref(0)
const query = reactive<API.AdminQueryRequest>({ current: 1, pageSize: 10 })
const filter = reactive({ keyword: '', auditStatus: '', shelfStatus: undefined as number | undefined })
const form = reactive<API.ProductAddRequest>({
  categoryId: undefined,
  name: '',
  origin: '永春达埔',
  spec: '5斤装',
  price: 68,
  stock: 20,
  priceMode: 'pack',
  grade: '',
  fruitDiameter: '',
  netWeight: '',
  detailText: '',
  imageUrls: [],
})

const finding = computed(() => {
  const pending = rows.value.filter((item) => item.auditStatus === 'pending').length
  const off = rows.value.filter((item) => item.shelfStatus === 0).length
  if (pending === 0 && off === 0) {
    return '商品绑定当前溯源批次，买家看到的码来自这一批。'
  }
  return `${pending} 个商品在审核中，${off} 个已下架。上架前要审核通过且店铺营业。`
})

function flatten(list: API.CategoryVO[] | undefined, acc: API.CategoryVO[]) {
  for (const item of list || []) {
    acc.push(item)
    flatten(item.children, acc)
  }
  return acc
}

function auditText(value?: string) {
  return value ? AUDIT_STATUS_MAP[value as keyof typeof AUDIT_STATUS_MAP] || value : '—'
}

function shelfText(value?: number) {
  if (value === undefined || value === null) {
    return '—'
  }
  return SHELF_STATUS_MAP[value as keyof typeof SHELF_STATUS_MAP] || String(value)
}

function skuOf(product: API.Product) {
  return product.id ? skuMap.value[product.id] : undefined
}

/** 商品可售数取第一条规格，没有规格时按 0。 */
function availableOf(product: API.Product) {
  const sku = skuOf(product)
  return sku?.availableStock ?? 0
}

function batchOf(product: API.Product) {
  const sku = skuOf(product)
  return sku?.batchNo || '—'
}

async function loadMeta() {
  const [homeResponse, batchResponse, skuResponse] = await Promise.all([
    getHomeVo().catch(() => undefined),
    listMyBatch({ current: 1, pageSize: 50 }).catch(() => undefined),
    listMySkus().catch(() => undefined),
  ])
  if (homeResponse?.data.code === 0) {
    categories.value = flatten(homeResponse.data.data?.categoryList, [])
  }
  batches.value = batchResponse?.data.code === 0 ? batchResponse.data.data?.list ?? [] : []
  const skus = skuResponse?.data.code === 0 ? skuResponse.data.data ?? [] : []
  const map: Record<string, API.MerchantSkuVO> = {}
  for (const sku of skus) {
    if (sku.productId && !map[sku.productId]) {
      map[sku.productId] = sku
    }
  }
  skuMap.value = map
}

async function load() {
  loading.value = true
  try {
    const response = await listMyProduct({
      current: query.current,
      pageSize: query.pageSize,
      keyword: filter.keyword || undefined,
      auditStatus: filter.auditStatus || undefined,
      shelfStatus: filter.shelfStatus,
    })
    if (response.data.code !== 0) {
      message.error(response.data.message || '商品加载失败')
      return
    }
    rows.value = response.data.data?.list ?? []
    total.value = Number(response.data.data?.total ?? 0)
  } finally {
    loading.value = false
  }
}

async function refresh() {
  await Promise.all([load(), loadMeta()])
}

function search() {
  query.current = 1
  load()
}

function reset() {
  filter.keyword = ''
  filter.auditStatus = ''
  filter.shelfStatus = undefined
  query.current = 1
  load()
}

function changePage(page: number) {
  query.current = page
  load()
}

async function onPickCover(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) {
    return
  }
  const uploadForm = new FormData()
  uploadForm.append('file', file)
  const response = await uploadCover({}, { data: uploadForm, headers: { 'Content-Type': 'multipart/form-data' } })
  if (response.data.code !== 0 || !response.data.data) {
    message.error(response.data.message || '图片上传失败')
    return
  }
  form.imageUrls = [response.data.data]
  message.success('实拍图已上传')
  ;(event.target as HTMLInputElement).value = ''
}

async function createProduct() {
  if (!form.categoryId) {
    message.warning('请选择分类')
    return
  }
  if (!form.imageUrls?.length) {
    message.warning('请上传实拍图')
    return
  }
  saving.value = true
  try {
    const response = await addMyProduct(form)
    if (response.data.code !== 0) {
      message.error(response.data.message || '新建失败')
      return
    }
    message.success('草稿已保存，提交审核后才会出现在店铺')
    creating.value = false
    form.name = ''
    form.imageUrls = []
    await refresh()
  } finally {
    saving.value = false
  }
}

async function submitAudit(id?: string) {
  if (!id) {
    return
  }
  const response = await submitProduct({ id })
  if (response.data.code !== 0) {
    message.error(response.data.message || '提交失败')
    return
  }
  message.success('已提交审核')
  await refresh()
}

async function toggleShelf(record: API.Product) {
  const next = record.shelfStatus === 1 ? 0 : 1
  const response = await shelfProduct({ id: record.id, shelfStatus: next })
  if (response.data.code !== 0) {
    message.error(response.data.message || '上下架失败')
    return
  }
  message.success(next === 1 ? '已上架' : '已下架')
  await refresh()
}

onMounted(refresh)
</script>

<template>
  <div id="merchant-product-page">
    <MerchantGate>
      <MerchantPageHead title="商品管理" :finding="finding">
        <template #actions>
          <button type="button" class="desk-btn primary" @click="creating = !creating">
            {{ creating ? '收起' : '发布商品' }}
          </button>
        </template>
      </MerchantPageHead>

      <div class="desk-page">
        <section v-if="creating" class="desk-card">
          <h2>发布商品</h2>
          <form class="desk-form-grid create-form" @submit.prevent="createProduct">
            <label class="desk-field">
              <span>分类</span>
              <select v-model="form.categoryId">
                <option value="" disabled>选择分类</option>
                <option v-for="item in categories" :key="item.id" :value="item.id">{{ item.name }}</option>
              </select>
            </label>
            <label class="desk-field">
              <span>品名</span>
              <input v-model.trim="form.name" maxlength="128" placeholder="如岩峰芦柑" />
            </label>
            <label class="desk-field">
              <span>规格</span>
              <input v-model.trim="form.spec" maxlength="64" placeholder="如 5斤 · 特级" />
            </label>
            <label class="desk-field">
              <span>售价（元）</span>
              <input v-model.number="form.price" type="number" min="0" step="0.01" />
            </label>
            <label class="desk-field">
              <span>上架库存</span>
              <input v-model.number="form.stock" type="number" min="0" step="1" />
            </label>
            <label class="desk-field">
              <span>产地</span>
              <input v-model.trim="form.origin" maxlength="64" />
            </label>
            <label class="desk-field">
              <span>果径</span>
              <input v-model.trim="form.fruitDiameter" maxlength="32" placeholder="如 65mm 以上" />
            </label>
            <label class="desk-field">
              <span>净重</span>
              <input v-model.trim="form.netWeight" maxlength="32" placeholder="如 5斤" />
            </label>
            <label class="desk-field">
              <span>等级</span>
              <input v-model.trim="form.grade" maxlength="32" placeholder="如 特级" />
            </label>
            <label class="desk-field desk-span-2">
              <span>实拍图</span>
              <input type="file" accept="image/*" @change="onPickCover" />
              <img v-if="form.imageUrls?.length" class="cover-thumb" :src="fileUrl(form.imageUrls[0])" alt="实拍图" />
            </label>
            <label class="desk-field desk-span-2">
              <span>详情</span>
              <textarea v-model.trim="form.detailText" maxlength="1000" rows="3" placeholder="产地、口感、采摘等买家关心的事" />
            </label>
            <div class="desk-span-2 desk-actions">
              <button type="submit" class="desk-btn primary" :disabled="saving">{{ saving ? '保存中…' : '保存草稿' }}</button>
              <button type="button" class="desk-btn" @click="creating = false">取消</button>
            </div>
          </form>
        </section>

        <form class="desk-card desk-filters" @submit.prevent="search">
          <label class="desk-field">
            <span>品名</span>
            <input v-model.trim="filter.keyword" placeholder="商品名关键字" />
          </label>
          <label class="desk-field">
            <span>审核</span>
            <select v-model="filter.auditStatus">
              <option value="">全部</option>
              <option v-for="item in AUDIT_STATUS_OPTIONS" :key="item.value" :value="item.value">{{ item.label }}</option>
            </select>
          </label>
          <label class="desk-field">
            <span>上下架</span>
            <select v-model="filter.shelfStatus">
              <option :value="undefined">全部</option>
              <option :value="1">上架</option>
              <option :value="0">下架</option>
            </select>
          </label>
          <div class="desk-filter-actions">
            <button type="submit" class="desk-btn primary">查询</button>
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <section class="desk-card">
          <div class="desk-card-h">
            <h2>在售与草稿</h2>
            <span class="desk-hint">共 {{ total }} 个商品</span>
          </div>
          <div class="desk-table-scroll">
            <table class="desk-table">
              <thead>
                <tr>
                  <th>封面</th>
                  <th>商品</th>
                  <th>产地</th>
                  <th class="num">售价</th>
                  <th class="num">可售</th>
                  <th>绑定批次</th>
                  <th>审核</th>
                  <th>上架</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="rows.length === 0">
                  <td class="desk-empty" colspan="9">{{ loading ? '加载中…' : '没有符合条件的商品。' }}</td>
                </tr>
                <tr v-for="row in rows" :key="row.id">
                  <td class="desk-thumb">
                    <img v-if="row.coverUrl" :src="fileUrl(row.coverUrl)" :alt="row.name || '商品图'" />
                    <span v-else class="desk-hint">无图</span>
                  </td>
                  <td class="desk-name">
                    <b>{{ row.name || '—' }}</b>
                    <span>
                      {{ row.spec || '未填规格' }} · {{ row.fruitDiameter || '果径待填' }} ·
                      {{ row.netWeight || '净重待填' }} · {{ row.grade || '未定级' }}
                    </span>
                  </td>
                  <td>{{ row.origin || '—' }}</td>
                  <td class="num">{{ yuan(row.price) }}</td>
                  <td class="num" :class="{ 'desk-bad-num': availableOf(row) <= (skuOf(row)?.safetyStock ?? 0) }">
                    {{ availableOf(row) }}
                  </td>
                  <td class="desk-mono">{{ batchOf(row) }}</td>
                  <td><MerchantPill :text="auditText(row.auditStatus)" /></td>
                  <td><MerchantPill :text="shelfText(row.shelfStatus)" /></td>
                  <td class="ops">
                    <button v-if="row.auditStatus !== 'pending'" type="button" class="desk-btn text" @click="submitAudit(row.id)">
                      提交审核
                    </button>
                    <button type="button" class="desk-btn text" @click="toggleShelf(row)">{{ row.shelfStatus === 1 ? '下架' : '上架' }}</button>
                  </td>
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

<style scoped>
.create-form {
  margin-top: 12px;
}

.cover-thumb {
  display: block;
  width: 160px;
  height: 96px;
  margin-top: 8px;
  border: 1px solid var(--desk-line);
  border-radius: 2px;
  object-fit: cover;
}

.desk-thumb img {
  display: block;
  width: 56px;
  height: 40px;
  border: 1px solid var(--desk-line);
  border-radius: 2px;
  object-fit: cover;
}

.ops {
  white-space: nowrap;
}
</style>
