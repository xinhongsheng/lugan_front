<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { clearMenuItem, getMenuData } from '@ant-design-vue/pro-layout'
import { getLoginUser } from '@/api/userController'
import { HOME_ART } from '@/constants/homeArt'
import { fileUrl } from '@/utils/fileUrl'

const router = useRouter()
const route = useRoute()
const { menuData } = getMenuData(clearMenuItem(router.getRoutes()))

const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect width="32" height="32" fill="#1f2b4d"/>
    <circle cx="16" cy="19" r="8" fill="#f7941d"/>
    <path d="M16 9c0-3 2-5 5-5" fill="none" stroke="#f4f4f2" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
)}`

const collapsed = ref(window.innerWidth < 992)
const openKeys = ref<string[]>([])
const selectedKeys = ref<string[]>([route.path])
const ready = ref(false)
const loginUser = ref<API.UserVO | null>(null)

const isFlush = computed(
  () =>
    route.path === '/' ||
    route.path.startsWith('/user/login') ||
    route.path.startsWith('/user/register') ||
    route.path.startsWith('/user/reset') ||
    route.path.startsWith('/user/profile') ||
    route.path.startsWith('/promotion') ||
    route.path.startsWith('/admin') ||
    route.path.startsWith('/merchant'),
)
const SHOP_NAV = [
  { path: '/', label: '首页' },
  { path: '/presale', label: '采摘预售' },
  { path: '/promotion', label: '团购批发' },
  { path: '/cart', label: '购物车' },
]

function navOn(path: string) {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path === path || route.path.startsWith(`${path}/`)
}

function avatarSrc(path?: string) {
  return fileUrl(path)
}

function avatarText(user: API.UserVO) {
  return (user.userName || user.userAccount || '芦').slice(0, 1)
}

const layoutConf = reactive({
  title: '',
  logo: LOGO,
  layout: 'top' as const,
  navTheme: 'light' as const,
  headerTheme: 'light' as const,
  contentWidth: 'Fluid' as const,
  fixedHeader: true,
  fixSiderbar: false,
  headerHeight: 64,
  menuData,
})

async function loadLoginUser() {
  try {
    const response = await getLoginUser({ skipAuthRedirect: true })
    loginUser.value = response.data.code === 0 ? response.data.data ?? null : null
  } catch {
    loginUser.value = null
  } finally {
    ready.value = true
  }
}

watch(
  () => route.path,
  (path) => {
    selectedKeys.value = [path]
    layoutConf.contentWidth = 'Fluid'
    loadLoginUser()
  },
  { immediate: true },
)
</script>

<template>
  <div id="site-shell" class="site-shell" :class="{ 'is-flush': isFlush }">
    <pro-layout
      v-bind="layoutConf"
      v-model:collapsed="collapsed"
      v-model:selected-keys="selectedKeys"
      v-model:open-keys="openKeys"
      :menu-render="false"
      :collapsed-button-render="false"
      :locale="false"
    >
      <template #headerRender>
        <header class="mall-top">
          <div class="mall-top-inner">
            <router-link to="/" class="mall-brand">
              <img class="mall-mark" :src="HOME_ART.logo" alt="" />
              <span>
                <strong>泉州永春芦柑营销平台</strong>
                <small>永春芦柑 · 产地直供 · 助农兴农</small>
              </span>
            </router-link>
            <nav class="shop-nav" aria-label="商城导航">
              <router-link v-for="item in SHOP_NAV" :key="item.path" :to="item.path" :class="{ on: navOn(item.path) }">
                {{ item.label }}
              </router-link>
            </nav>
            <router-link v-if="loginUser" to="/user/profile" class="avatar-link" title="个人中心">
              <a-avatar :size="32" :src="avatarSrc(loginUser.userAvatar)">
                {{ avatarText(loginUser) }}
              </a-avatar>
              <span>{{ loginUser.userName || loginUser.userAccount }}</span>
            </router-link>
            <div v-else-if="ready" class="account">
              <router-link to="/user/login">登录</router-link>
              <router-link to="/user/register">注册</router-link>
            </div>
          </div>
        </header>
      </template>
      <div class="page-shell" :class="{ flush: isFlush }">
        <router-view />
      </div>
      <template #footerRender>
        <div v-if="!isFlush" class="footer">
          <p class="footer-main">泉州永春芦柑营销平台</p>
          <p class="footer-sub">产地直供 · 采摘批次可溯源 · 助农增收</p>
        </div>
      </template>
    </pro-layout>
  </div>
</template>

<style scoped>
.mall-top {
  height: 64px;
  background: #fff;
  border-bottom: 1px solid var(--field-2);
  line-height: 1.2;
}

.mall-top-inner {
  display: flex;
  align-items: center;
  gap: 20px;
  box-sizing: border-box;
  width: 100%;
  max-width: var(--content-max);
  height: 64px;
  margin: 0 auto;
  padding: 0 var(--page-gutter);
}

.account {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 16px;
  margin-left: auto;
  white-space: nowrap;
}

.account a {
  color: var(--ink);
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}

.account a:hover {
  color: #e8870a;
}

.avatar-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  color: var(--ink);
  font-size: 14px;
  text-decoration: none;
}

.shop-nav {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  gap: 4px;
  min-width: 0;
}

.shop-nav a {
  padding: 6px 12px;
  color: var(--ink);
  font-size: 14px;
  text-decoration: none;
  white-space: nowrap;
}

.shop-nav a.on {
  color: #e8870a;
  font-weight: 600;
}

.shop-nav a:hover {
  color: #e8870a;
}

.page-shell {
  box-sizing: border-box;
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 24px var(--page-gutter) 48px;
}

.page-shell.flush {
  max-width: none;
  padding: 0;
}

.footer {
  padding: 20px 0 28px;
  text-align: center;
  background: var(--surface);
}

.footer-main {
  margin: 0;
  color: var(--ink);
  font-size: 13px;
  font-weight: 500;
}

.footer-sub {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 12px;
}
</style>

<style>
.site-shell .ant-pro-top-nav-header {
  background: var(--bg) !important;
  box-shadow: none !important;
  border-bottom: 1px solid var(--field-2);
}

/* 顶栏与正文同一条内容轨，避免「导航全宽、内容收窄」的宽窄错位 */
.site-shell .ant-pro-top-nav-header-main {
  box-sizing: border-box !important;
  width: 100% !important;
  max-width: var(--content-max) !important;
  margin: 0 auto !important;
  padding-left: var(--page-gutter) !important;
  padding-right: var(--page-gutter) !important;
}

.site-shell .ant-layout-header,
.site-shell .ant-pro-global-header,
.site-shell .ant-pro-top-nav-header {
  height: 64px !important;
  line-height: normal !important;
}

.site-shell .ant-pro-global-header-collapsed-button,
.site-shell .ant-pro-top-nav-header-menu,
.site-shell .ant-menu-horizontal {
  display: none !important;
}

.site-shell .ant-pro-global-header-logo,
.site-shell .ant-pro-top-nav-header-logo {
  width: auto !important;
  min-width: 240px !important;
  overflow: visible !important;
}

.site-shell .mall-brand {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 10px;
  line-height: 1.2;
  color: #e8870a;
  text-decoration: none;
  white-space: nowrap;
}

.site-shell .mall-mark {
  display: block;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
}

.site-shell .mall-brand strong,
.site-shell .mall-brand small {
  display: block;
}

.site-shell .mall-brand strong {
  color: #e8870a;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.03em;
}

.site-shell .mall-brand small {
  margin-top: 2px;
  color: #8a8a8a;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.3;
}

@media (max-width: 760px) {
  .shop-nav,
  .mall-brand small {
    display: none;
  }

  .mall-brand strong {
    font-size: 15px;
  }
}

.site-shell .ant-menu-horizontal {
  border-bottom: none !important;
}

.site-shell .ant-layout-content {
  width: 100%;
}

.site-shell.is-flush .ant-layout-footer,
.site-shell.is-flush .ant-pro-top-nav-header,
.site-shell.is-flush .ant-pro-global-header,
.site-shell.is-flush .ant-layout-header,
.site-shell.is-flush .ant-drawer,
.site-shell.is-flush .ant-drawer-mask {
  display: none !important;
}

.site-shell.is-flush .ant-pro-layout .ant-layout,
.site-shell.is-flush .ant-pro-layout-content,
.site-shell.is-flush .ant-layout-content {
  padding: 0 !important;
  margin: 0 !important;
  background: #f5f5f5 !important;
}

.site-shell.is-flush .ant-pro-page-container-wrap .ant-page-header-heading,
.site-shell.is-flush .ant-pro-page-container-wrap .ant-page-header-footer {
  box-sizing: border-box;
  max-width: 100%;
  margin-right: 0;
  margin-left: 0;
}

.site-shell.is-flush .ant-pro-page-container-children-content {
  padding-top: 16px;
}
</style>
