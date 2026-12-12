<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMyMerchant } from '@/api/merchantController'
import { listMySkus } from '@/api/productSkuController'
import { countMerchantPendingRefund } from '@/api/refundController'
import { countPendingReview } from '@/api/reviewController'
import { AREA_MAP } from '@/constants/area'

const route = useRoute()
const router = useRouter()

const shopName = ref('')
const farmerName = ref('')
const areaText = ref('')
const navOpen = ref(false)
const alertCount = ref(0)
const refundCount = ref(0)
const reviewCount = ref(0)

const NAV: { label?: string; items: { path: string; label: string; badge?: string }[] }[] = [
  { items: [{ path: '/merchant/apply', label: '入驻资料' }] },
  {
    label: '货品',
    items: [
      { path: '/merchant/product', label: '商品管理' },
      { path: '/merchant/stock', label: '现货库存', badge: 'stock' },
      { path: '/merchant/presale', label: '预售供货' },
      { path: '/merchant/trace', label: '溯源建档' },
    ],
  },
  {
    label: '交易',
    items: [
      { path: '/merchant/order', label: '现货订单' },
      { path: '/merchant/refund', label: '退款处理', badge: 'refund' },
    ],
  },
  {
    label: '经营',
    items: [
      { path: '/merchant/stat', label: '经营统计' },
      { path: '/merchant/harvest', label: '采摘余量' },
      { path: '/merchant/review', label: '评价回复', badge: 'review' },
      { path: '/merchant/story', label: '农户故事' },
    ],
  },
]

const pageTitle = computed(() => String(route.meta.title || '商家后台'))
const groupTitle = computed(() => {
  const found = NAV.find((group) => group.items.some((item) => item.path === route.path))
  return found?.label || '店铺'
})
const avatarText = computed(() => (farmerName.value || shopName.value || '农').slice(0, 1))

function badgeOf(key?: string) {
  if (key === 'stock' && alertCount.value > 0) {
    return alertCount.value
  }
  if (key === 'refund' && refundCount.value > 0) {
    return refundCount.value
  }
  if (key === 'review' && reviewCount.value > 0) {
    return reviewCount.value
  }
  return 0
}

function go(path: string) {
  navOpen.value = false
  if (path !== route.path) {
    router.push(path)
  }
}

/**
 * 返回上一层。站内有商家页历史就回退，直接打开本页则回商家后台首屏。
 */
function goBack() {
  navOpen.value = false
  const fromMerchant = window.history.state?.back
  if (typeof fromMerchant === 'string' && fromMerchant.startsWith('/merchant')) {
    router.back()
    return
  }
  router.push('/merchant/apply')
}

function goMall() {
  navOpen.value = false
  router.push('/')
}

async function loadShop() {
  try {
    const response = await getMyMerchant({ skipAuthRedirect: true })
    const shop = response.data.code === 0 ? response.data.data : undefined
    shopName.value = shop?.shopName || ''
    farmerName.value = shop?.farmerName || shop?.userName || ''
    const code = shop?.originAreaCode
    areaText.value = (code && AREA_MAP[code as keyof typeof AREA_MAP]) || ''
  } catch {
    shopName.value = ''
    farmerName.value = ''
    areaText.value = ''
  }
}

async function loadBadges() {
  const [skuResponse, refundResponse, reviewResponse] = await Promise.all([
    listMySkus({ skipAuthRedirect: true }).catch(() => undefined),
    countMerchantPendingRefund({ skipAuthRedirect: true }).catch(() => undefined),
    countPendingReview({ skipAuthRedirect: true }).catch(() => undefined),
  ])
  const skus = skuResponse?.data.code === 0 ? skuResponse.data.data ?? [] : []
  alertCount.value = skus.filter((item) => item.warnFlag === 1).length
  refundCount.value = refundResponse?.data.code === 0 ? Number(refundResponse.data.data ?? 0) : 0
  reviewCount.value = reviewResponse?.data.code === 0 ? Number(reviewResponse.data.data ?? 0) : 0
}

onMounted(() => {
  loadShop()
  loadBadges()
})

watch(
  () => route.path,
  () => {
    navOpen.value = false
    loadBadges()
  },
)
</script>

<template>
  <div id="merchant-desk" class="desk">
    <aside class="desk-side" :class="{ open: navOpen }">
      <div class="desk-brand">
        <span class="desk-mark" aria-hidden="true">柑</span>
        <div>
          <strong>{{ shopName || '商家后台' }}</strong>
          <small>{{ areaText ? `${areaText} · 一果一码` : '永春芦柑 · 一果一码' }}</small>
        </div>
      </div>
      <nav class="desk-nav">
        <template v-for="group in NAV" :key="group.label || 'shop'">
          <div v-if="group.label" class="desk-group">{{ group.label }}</div>
          <button
            v-for="item in group.items"
            :key="item.path"
            type="button"
            class="desk-item"
            :class="{ active: route.path === item.path }"
            @click="go(item.path)"
          >
            <span>{{ item.label }}</span>
            <span v-if="badgeOf(item.badge)" class="desk-badge">{{ badgeOf(item.badge) }}</span>
          </button>
        </template>
      </nav>
      <div class="desk-me">
        <span class="desk-avatar">{{ avatarText }}</span>
        <div>
          <b>{{ farmerName || '—' }}</b>
          <span>{{ areaText ? `${areaText} 农户` : '店铺主' }}</span>
        </div>
      </div>
      <button type="button" class="desk-item desk-shop-link" @click="goMall">返回商城首页</button>
    </aside>
    <div class="desk-main">
      <header class="desk-top">
        <div class="desk-top-left">
          <button type="button" class="desk-btn desk-menu-btn" @click="navOpen = !navOpen">菜单</button>
          <button type="button" class="desk-btn desk-back-btn" @click="goBack">返回</button>
          <div class="desk-crumb">
            <span>{{ shopName || '商家后台' }}</span>
            <span>/</span>
            <span>{{ groupTitle }}</span>
            <span>/</span>
            <b>{{ pageTitle }}</b>
          </div>
        </div>
        <button type="button" class="desk-btn desk-exit-btn" @click="goMall">返回商城</button>
      </header>
      <main class="desk-canvas">
        <router-view />
      </main>
    </div>
  </div>
</template>
