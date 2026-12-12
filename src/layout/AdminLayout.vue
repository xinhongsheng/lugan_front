<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getLoginUser } from '@/api/userController'

const route = useRoute()
const router = useRouter()
const role = ref('')

const ROLE_NAME: Record<string, string> = {
  admin: '管理员',
  operator: '运营人员',
}

const groups = [
  {
    title: '系统',
    items: [{ path: '/admin', label: '基础系统' }],
  },
  {
    title: '商品',
    items: [{ path: '/admin/catalog', label: '商品类目' }],
  },
  {
    title: '交易',
    items: [
      { path: '/admin/order', label: '订单交易' },
      { path: '/admin/refund', label: '退款审核' },
      { path: '/admin/freight', label: '运费模板' },
      { path: '/admin/payment', label: '支付流水' },
    ],
  },
  {
    title: '产销',
    items: [{ path: '/admin/harvest', label: '行情看板' }],
  },
  {
    title: '营销',
    items: [
      { path: '/admin/marketing', label: '营销管理' },
      { path: '/admin/presale', label: '预售配置' },
      { path: '/admin/presale-order', label: '预售订单' },
      { path: '/admin/presale-task', label: '关单日志' },
    ],
  },
  {
    title: '溯源',
    items: [{ path: '/admin/trace', label: '溯源管理' }],
  },
  {
    title: '内容',
    items: [
      { path: '/admin/article', label: '内容审核' },
      { path: '/admin/topic', label: '采摘季专题' },
    ],
  },
]

const selectedKeys = computed(() => [route.path])
const roleText = computed(() => ROLE_NAME[role.value] || '')

function onMenu(info: { key: string | number }) {
  const key = String(info.key)
  if (key !== route.path) {
    router.push(key)
  }
}

onMounted(async () => {
  try {
    const response = await getLoginUser({ skipAuthRedirect: true })
    role.value = response.data.code === 0 ? response.data.data?.userRole || '' : ''
  } catch {
    role.value = ''
  }
})
</script>

<template>
  <div id="admin-layout" class="admin-shell">
    <aside class="admin-side">
      <div class="admin-brand">管理后台</div>
      <a-menu mode="inline" :selected-keys="selectedKeys" @click="onMenu">
        <a-menu-item-group v-for="group in groups" :key="group.title" :title="group.title">
          <a-menu-item v-for="item in group.items" :key="item.path">{{ item.label }}</a-menu-item>
        </a-menu-item-group>
      </a-menu>
    </aside>
    <div class="admin-main">
      <header class="admin-top">
        <span v-if="roleText" class="admin-role">{{ roleText }}</span>
        <router-link to="/">返回商城</router-link>
      </header>
      <div class="admin-content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  display: flex;
  min-height: 100vh;
  background: #f5f5f5;
}

.admin-side {
  position: sticky;
  top: 0;
  flex: 0 0 220px;
  width: 220px;
  height: 100vh;
  overflow: auto;
  background: #fff;
  border-right: 1px solid #f0f0f0;
}

.admin-brand {
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 20px;
  color: #1f2b4d;
  font-weight: 600;
  border-bottom: 1px solid #f0f0f0;
}

.admin-side :deep(.ant-menu) {
  border-inline-end: none;
}

.admin-main {
  flex: 1;
  min-width: 0;
  overflow-x: hidden;
}

.admin-top {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  height: 56px;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 3;
}

.admin-role {
  color: #999;
  font-size: 13px;
  white-space: nowrap;
}

.admin-top a {
  flex: 0 0 auto;
  color: #1f2b4d;
  font-size: 14px;
  white-space: nowrap;
}

.admin-content {
  min-width: 0;
}

.admin-content :deep(.ant-pro-page-container),
.admin-content :deep(.ant-table-wrapper),
.admin-content :deep(.ant-table),
.admin-content :deep(.ant-table-container) {
  max-width: 100%;
}

.admin-content :deep(.ant-table-content) {
  overflow-x: auto;
}

.admin-content :deep(th.ant-table-cell:last-child),
.admin-content :deep(td.ant-table-cell:last-child) {
  position: sticky;
  right: 0;
  z-index: 2;
  min-width: 132px;
  background: #fff;
  box-shadow: -8px 0 8px -8px rgb(31 43 77 / 16%);
}

.admin-content :deep(th.ant-table-cell:last-child) {
  background: #fafafa;
}
</style>
