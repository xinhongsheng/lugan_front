<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMyMerchant } from '@/api/merchantController'

const route = useRoute()
const router = useRouter()
const shopName = ref('')
const auditStatus = ref('')

const AUDIT_NAME: Record<string, string> = {
  pending: '待审核',
  passed: '营业中',
  rejected: '已驳回',
}

const groups = [
  {
    title: '店铺',
    items: [{ path: '/merchant/apply', label: '入驻资料' }],
  },
  {
    title: '货品',
    items: [
      { path: '/merchant/product', label: '商品管理' },
      { path: '/merchant/stock', label: '现货库存' },
      { path: '/merchant/presale', label: '预售供货' },
      { path: '/merchant/trace', label: '溯源建档' },
    ],
  },
  {
    title: '交易',
    items: [
      { path: '/merchant/order', label: '现货订单' },
      { path: '/merchant/refund', label: '退款处理' },
    ],
  },
  {
    title: '经营',
    items: [
      { path: '/merchant/stat', label: '经营统计' },
      { path: '/merchant/review', label: '评价回复' },
    ],
  },
]

const selectedKeys = computed(() => [route.path])
const pageTitle = computed(() => String(route.meta.title || '商家后台'))
const auditText = computed(() => AUDIT_NAME[auditStatus.value] || '')

function onMenu(info: { key: string | number }) {
  const key = String(info.key)
  if (key !== route.path) {
    router.push(key)
  }
}

onMounted(async () => {
  try {
    const response = await getMyMerchant({ skipAuthRedirect: true })
    const shop = response.data.code === 0 ? response.data.data : undefined
    shopName.value = shop?.shopName || ''
    auditStatus.value = shop?.auditStatus || ''
  } catch {
    shopName.value = ''
    auditStatus.value = ''
  }
})
</script>

<template>
  <div id="merchant-layout" class="desk">
    <aside class="desk-side">
      <div class="desk-brand">
        <span class="mark" aria-hidden="true" />
        <span>
          <strong>商家后台</strong>
          <small>{{ shopName || '永春芦柑' }}</small>
        </span>
      </div>
      <a-menu mode="inline" :selected-keys="selectedKeys" @click="onMenu">
        <a-menu-item-group v-for="group in groups" :key="group.title" :title="group.title">
          <a-menu-item v-for="item in group.items" :key="item.path">{{ item.label }}</a-menu-item>
        </a-menu-item-group>
      </a-menu>
    </aside>
    <div class="desk-main">
      <header class="desk-top">
        <h1>{{ pageTitle }}</h1>
        <div class="desk-tools">
          <span v-if="auditText" class="status" :data-status="auditStatus">{{ auditText }}</span>
          <router-link to="/">返回商城</router-link>
        </div>
      </header>
      <div :key="route.path" class="desk-canvas">
        <router-view />
      </div>
    </div>
  </div>
</template>

<style scoped>
.desk {
  display: flex;
  min-height: 100vh;
  background: var(--surface);
  color: var(--ink);
}

.desk-side {
  position: sticky;
  top: 0;
  flex: 0 0 232px;
  width: 232px;
  height: 100vh;
  overflow: auto;
  background: var(--bg);
  border-right: 1px solid var(--field-2);
  scrollbar-color: var(--field-2) transparent;
}

.desk-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 72px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--field-2);
}

.mark {
  flex: 0 0 28px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 62%, var(--accent) 0 46%, transparent 47%),
    radial-gradient(circle at 62% 18%, var(--ink) 0 2px, transparent 3px);
  box-shadow: inset 0 0 0 1.5px var(--ink);
}

.desk-brand strong,
.desk-top h1 {
  display: block;
  margin: 0;
  color: var(--ink);
  font-weight: 600;
  letter-spacing: -0.03em;
}

.desk-brand strong {
  font-size: 16px;
  line-height: 1.2;
}

.desk-brand small {
  display: block;
  margin-top: 2px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.3;
}

.desk-side :deep(.ant-menu) {
  border-inline-end: none;
  padding: 8px 0 24px;
}

.desk-side :deep(.ant-menu-item) {
  margin-inline: 8px;
  width: calc(100% - 16px);
  border-radius: var(--radius);
}

.desk-main {
  flex: 1;
  min-width: 0;
}

.desk-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 72px;
  padding: 12px 28px;
  background: var(--bg);
  border-bottom: 1px solid var(--field-2);
}

.desk-top h1 {
  font-size: 22px;
  line-height: 1.2;
}

.desk-tools {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 0 0 auto;
}

.status {
  padding: 4px 8px;
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
}

.status[data-status='passed'] {
  background: color-mix(in srgb, var(--accent) 22%, white);
}

.status[data-status='rejected'] {
  background: #fde8e4;
  color: #8a2b1b;
}

.desk-top a {
  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.desk-top a:hover {
  color: var(--accent);
}

.desk-canvas {
  padding: 24px 28px 56px;
  animation: desk-in 180ms var(--ease-out);
}

.desk-canvas :deep(.ant-card) {
  border-color: var(--field-2);
  border-radius: var(--radius);
  box-shadow: 0 8px 24px rgb(31 43 77 / 5%);
}

.desk-canvas :deep(.ant-card + .ant-card) {
  margin-top: 16px;
}

.desk-canvas :deep(.ant-card-head-title) {
  font-weight: 600;
  letter-spacing: -0.02em;
}

.desk-canvas :deep(.ant-form-inline) {
  row-gap: 12px;
}

.desk-canvas :deep(.ant-table-wrapper) {
  overflow-x: auto;
}

@keyframes desk-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

@media (max-width: 800px) {
  .desk {
    flex-direction: column;
  }

  .desk-side {
    position: sticky;
    z-index: 2;
    flex-basis: auto;
    width: 100%;
    height: auto;
    max-height: 46vh;
    border-right: 0;
    border-bottom: 1px solid var(--field-2);
  }

  .desk-top,
  .desk-canvas {
    padding-right: 16px;
    padding-left: 16px;
  }

  .desk-top h1 {
    font-size: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .desk-canvas {
    animation: none;
  }
}
</style>
