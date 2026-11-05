<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { FooterToolbar } from '@ant-design-vue/pro-layout'
import {
  checkCart,
  deleteCart,
  listMyCartVoByPage,
  quoteCart,
  updateCart,
} from '@/api/cartController'
import { luganFruitSvg } from '@/constants/taste'
import { fileUrl } from '@/utils/fileUrl'

const router = useRouter()
const loading = ref(false)
const acting = ref(false)
const rows = ref<API.CartVO[]>([])
const selected = ref<string[]>([])
const quote = ref<API.CartQuoteVO>({})
const province = ref('福建省')

const provinces = [
  { label: '福建省内', value: '福建省' },
  { label: '省外', value: '浙江省' },
]

const allChecked = computed(() => rows.value.length > 0 && selected.value.length === rows.value.length)
const someChecked = computed(() => selected.value.length > 0 && !allChecked.value)
const subTitle = computed(() => {
  if (loading.value && rows.value.length === 0) {
    return '正在读取购物车'
  }
  if (rows.value.length === 0) {
    return '还没有放入芦柑'
  }
  return `${rows.value.length} 件商品，已选 ${selected.value.length} 件`
})
const money = (value?: number) => Number(value ?? 0).toFixed(2)

function goBack() {
  const back = window.history.state?.back
  if (typeof back === 'string' && back.length > 0) {
    router.back()
    return
  }
  router.push('/')
}

function coverOf(row: API.CartVO) {
  return fileUrl(row.coverUrl) || luganFruitSvg(1)
}

function modeText(mode?: string) {
  return mode === 'jin' ? '按斤' : '按件'
}

function shortOfStock(row: API.CartVO) {
  return (row.stock ?? 0) < (row.quantity ?? 0)
}

function isChecked(id?: string) {
  return Boolean(id && selected.value.includes(id))
}

async function load() {
  loading.value = true
  try {
    const response = await listMyCartVoByPage({ current: 1, pageSize: 50 })
    const body = response.data
    if (body.code !== 0) {
      if (body.code !== 40100) {
        message.error(body.message || '购物车加载失败')
      }
      return
    }
    rows.value = body.data?.list ?? []
    selected.value = rows.value.filter((item) => item.checked === 1 && item.id).map((item) => item.id as string)
    await refreshQuote()
  } catch {
    message.error('购物车加载失败')
  } finally {
    loading.value = false
  }
}

async function refreshQuote() {
  const response = await quoteCart({ province: province.value })
  if (response.data.code === 0 && response.data.data) {
    quote.value = response.data.data
  }
}

async function syncCheck(ids: string[], checked: number) {
  if (ids.length === 0) {
    return true
  }
  const response = await checkCart({ ids, checked })
  if (response.data.code !== 0 && response.data.code !== 40100) {
    message.error(response.data.message || '勾选失败')
    return false
  }
  return response.data.code === 0
}

function onRowCheck(row: API.CartVO, event: { target?: { checked?: boolean } }) {
  toggleOne(row, Boolean(event.target?.checked))
}

async function toggleOne(row: API.CartVO, checked: boolean) {
  if (!row.id) {
    return
  }
  const ok = await syncCheck([row.id], checked ? 1 : 0)
  if (!ok) {
    return
  }
  selected.value = checked
    ? selected.value.includes(row.id) ? selected.value : [...selected.value, row.id]
    : selected.value.filter((id) => id !== row.id)
  await refreshQuote()
}

async function toggleAll(checked: boolean) {
  const ids = rows.value.map((item) => item.id).filter((id): id is string => Boolean(id))
  const ok = await syncCheck(ids, checked ? 1 : 0)
  if (!ok) {
    return
  }
  selected.value = checked ? ids : []
  await refreshQuote()
}

async function changeQuantity(row: API.CartVO, value: number | null) {
  if (!row.id || value == null || value < 1) {
    return
  }
  const response = await updateCart({ id: row.id, quantity: value })
  if (response.data.code !== 0) {
    if (response.data.code !== 40100) {
      message.error(response.data.message || '数量修改失败')
    }
    await load()
    return
  }
  row.quantity = value
  if (row.salePrice != null) {
    row.lineAmount = Number(row.salePrice) * value
  }
  await refreshQuote()
}

async function removeRows(ids: string[]) {
  if (ids.length === 0) {
    message.warning('请先选择商品')
    return
  }
  acting.value = true
  try {
    const response = await deleteCart({ ids })
    if (response.data.code === 0) {
      message.success('已删除')
      await load()
      return
    }
    if (response.data.code !== 40100) {
      message.error(response.data.message || '删除失败')
    }
  } catch {
    message.error('删除失败')
  } finally {
    acting.value = false
  }
}

function checkout() {
  if (selected.value.length === 0) {
    message.warning('请先选择商品')
    return
  }
  router.push({ path: '/order/confirm', query: { province: province.value } })
}

watch(province, () => {
  refreshQuote()
})

onMounted(load)
</script>

<template>
  <div id="cart-page">
    <page-container ghost :page-header-render="false" :breadcrumb="false">
      <a-page-header title="购物车" :sub-title="subTitle" @back="goBack">
        <template #extra>
          <a-button @click="router.push('/')">继续挑选</a-button>
          <a-popconfirm
            v-if="rows.length"
            title="删除已选商品？"
            ok-text="删除"
            cancel-text="取消"
            :disabled="selected.length === 0"
            @confirm="removeRows(selected)"
          >
            <a-button danger :disabled="selected.length === 0" :loading="acting">删除选中</a-button>
          </a-popconfirm>
        </template>
        <div v-if="rows.length" class="quote">
          <a-space wrap>
            <span>配送范围</span>
            <a-segmented v-model:value="province" :options="provinces" />
          </a-space>
          <a-descriptions :column="{ xs: 1, sm: 3 }" size="small">
            <a-descriptions-item label="商品总额">¥{{ money(quote.goodsAmount) }}</a-descriptions-item>
            <a-descriptions-item label="运费">
              {{ quote.freeShipping ? '已包邮' : `¥${money(quote.freightAmount)}` }}
            </a-descriptions-item>
            <a-descriptions-item label="优惠">
              {{ quote.couponName || '暂无可用券' }} -¥{{ money(quote.discountAmount) }}
            </a-descriptions-item>
          </a-descriptions>
          <p v-if="quote.ruleText" class="rule">{{ quote.ruleText }}</p>
        </div>
      </a-page-header>

      <a-spin :spinning="loading && rows.length === 0">
        <section v-if="!loading && rows.length === 0" class="empty">
          <p>还没有放入芦柑。</p>
          <a-button type="primary" @click="router.push('/')">去首页挑选</a-button>
        </section>

        <section v-else-if="rows.length" class="lines">
          <a-table
            class="wide"
            :loading="loading"
            :data-source="rows"
            :pagination="false"
            row-key="id"
          >
            <a-table-column key="check" width="52">
              <template #title>
                <a-checkbox
                  :checked="allChecked"
                  :indeterminate="someChecked"
                  aria-label="全选"
                  @change="toggleAll(!allChecked)"
                />
              </template>
              <template #default="{ record }">
                <a-checkbox
                  :checked="isChecked(record.id)"
                  :aria-label="`选择${record.productName || '商品'}`"
                  @change="onRowCheck(record, $event)"
                />
              </template>
            </a-table-column>
            <a-table-column title="商品" key="product">
              <template #default="{ record }">
                <router-link
                  v-if="record.productId"
                  class="product"
                  :to="{ path: '/product/detail', query: { id: record.productId } }"
                >
                  <img :src="coverOf(record)" :alt="record.productName || '永春芦柑'" width="72" height="72" />
                  <span>
                    <strong>{{ record.productName || '永春芦柑' }}</strong>
                    <small>{{ record.skuName }} · {{ modeText(record.priceMode) }}</small>
                    <em v-if="shortOfStock(record)">库存不足，仅剩 {{ record.stock ?? 0 }}</em>
                  </span>
                </router-link>
                <div v-else class="product">
                  <img :src="coverOf(record)" :alt="record.productName || '永春芦柑'" width="72" height="72" />
                  <span>
                    <strong>{{ record.productName || '永春芦柑' }}</strong>
                    <small>{{ record.skuName }} · {{ modeText(record.priceMode) }}</small>
                  </span>
                </div>
              </template>
            </a-table-column>
            <a-table-column title="单价" key="price" width="110">
              <template #default="{ record }"><span class="num">¥{{ money(record.salePrice) }}</span></template>
            </a-table-column>
            <a-table-column title="数量" key="quantity" width="130">
              <template #default="{ record }">
                <a-input-number
                  :value="record.quantity"
                  :min="1"
                  :max="Math.max(record.stock || 1, 1)"
                  :aria-label="`${record.productName || '商品'}数量`"
                  @change="(value: number | null) => changeQuantity(record, value)"
                />
              </template>
            </a-table-column>
            <a-table-column title="库存" key="stock" width="80">
              <template #default="{ record }">{{ record.stock ?? 0 }}</template>
            </a-table-column>
            <a-table-column title="小计" key="line" width="120">
              <template #default="{ record }"><span class="num">¥{{ money(record.lineAmount) }}</span></template>
            </a-table-column>
            <a-table-column key="action" width="88">
              <template #default="{ record }">
                <a-popconfirm
                  title="从购物车删除这件商品？"
                  ok-text="删除"
                  cancel-text="取消"
                  @confirm="removeRows(record.id ? [record.id] : [])"
                >
                  <a-button type="link">删除</a-button>
                </a-popconfirm>
              </template>
            </a-table-column>
          </a-table>

          <ul class="stack">
            <li v-for="row in rows" :key="row.id">
              <a-checkbox
                :checked="isChecked(row.id)"
                :aria-label="`选择${row.productName || '商品'}`"
                @change="onRowCheck(row, $event)"
              />
              <router-link
                v-if="row.productId"
                class="product"
                :to="{ path: '/product/detail', query: { id: row.productId } }"
              >
                <img :src="coverOf(row)" :alt="row.productName || '永春芦柑'" width="72" height="72" />
                <span>
                  <strong>{{ row.productName || '永春芦柑' }}</strong>
                  <small>{{ row.skuName }} · {{ modeText(row.priceMode) }}</small>
                  <em v-if="shortOfStock(row)">库存不足，仅剩 {{ row.stock ?? 0 }}</em>
                </span>
              </router-link>
              <div v-else class="product">
                <img :src="coverOf(row)" :alt="row.productName || '永春芦柑'" width="72" height="72" />
                <span>
                  <strong>{{ row.productName || '永春芦柑' }}</strong>
                  <small>{{ row.skuName }} · {{ modeText(row.priceMode) }}</small>
                  <em v-if="shortOfStock(row)">库存不足，仅剩 {{ row.stock ?? 0 }}</em>
                </span>
              </div>
              <div class="line-ops">
                <a-input-number
                  :value="row.quantity"
                  :min="1"
                  :max="Math.max(row.stock || 1, 1)"
                  :aria-label="`${row.productName || '商品'}数量`"
                  @change="(value: number | null) => changeQuantity(row, value)"
                />
                <b class="num">¥{{ money(row.lineAmount) }}</b>
                <a-popconfirm
                  title="从购物车删除这件商品？"
                  ok-text="删除"
                  cancel-text="取消"
                  @confirm="removeRows(row.id ? [row.id] : [])"
                >
                  <a-button type="link">删除</a-button>
                </a-popconfirm>
              </div>
            </li>
          </ul>
        </section>
      </a-spin>

      <footer-toolbar v-if="rows.length">
        <template #extra>
          <a-checkbox
            :checked="allChecked"
            :indeterminate="someChecked"
            @change="toggleAll(!allChecked)"
          >
            全选
          </a-checkbox>
          <span class="picked">已选 {{ selected.length }} 件</span>
        </template>
        <div class="pay">
          <span>应付</span>
          <strong class="num">¥{{ money(quote.payAmount) }}</strong>
          <a-button type="primary" :disabled="selected.length === 0" @click="checkout">
            去结算<span v-if="selected.length">（{{ selected.length }}）</span>
          </a-button>
        </div>
      </footer-toolbar>
    </page-container>
  </div>
</template>

<style scoped>
#cart-page {
  color: var(--ink);
}

.quote {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rule,
.product small,
.picked,
.pay span {
  color: var(--muted);
}

.rule {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  min-height: 160px;
  padding: 8px 0 24px;
}

.empty p {
  margin: 0;
  font-size: 16px;
}

.lines {
  padding: 4px 0 8px;
}

.product {
  display: flex;
  align-items: center;
  gap: 12px;
  color: inherit;
  text-decoration: none;
}

.wide :deep(.product) {
  min-width: 240px;
}

.product img {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: var(--radius);
  background: var(--field-2);
}

.product strong,
.product small,
.product em {
  display: block;
}

.product strong {
  font-weight: 600;
  line-height: 1.35;
}

.product small,
.product em {
  margin-top: 4px;
}

.product em {
  color: #8a2b1b;
  font-style: normal;
}

.wide :deep(.ant-table-content) {
  overflow-x: auto;
}

.num {
  font-variant-numeric: tabular-nums;
}

.stack {
  display: none;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pay {
  display: flex;
  align-items: center;
  gap: 16px;
}

.pay strong {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1;
}

.picked {
  margin-left: 12px;
}

@media (max-width: 800px) {
  .wide {
    display: none;
  }

  .stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .stack li {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 12px;
    padding-top: 12px;
    border-top: 1px solid var(--field-2);
  }

  .line-ops {
    grid-column: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .pay {
    gap: 8px;
  }
}
</style>
