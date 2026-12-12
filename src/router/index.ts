import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import ArticleListPage from '@/pages/ArticleListPage.vue'
import ArticleDetailPage from '@/pages/ArticleDetailPage.vue'
import ProductDetailPage from '@/pages/ProductDetailPage.vue'
import CartPage from '@/pages/CartPage.vue'
import OrderConfirmPage from '@/pages/OrderConfirmPage.vue'
import OrderDetailPage from '@/pages/OrderDetailPage.vue'
import UserLoginPage from '@/pages/UserLoginPage.vue'
import UserRegisterPage from '@/pages/UserRegisterPage.vue'
import UserResetPage from '@/pages/UserResetPage.vue'
import UserProfilePage from '@/pages/UserProfilePage.vue'
import PromotionPage from '@/pages/PromotionPage.vue'
import AdminLayout from '@/layout/AdminLayout.vue'
import AdminPage from '@/pages/AdminPage.vue'
import AdminCatalogPage from '@/pages/AdminCatalogPage.vue'
import AdminOrderListPage from '@/pages/AdminOrderListPage.vue'
import AdminRefundAuditPage from '@/pages/AdminRefundAuditPage.vue'
import AdminFreightListPage from '@/pages/AdminFreightListPage.vue'
import AdminPresaleActivityPage from '@/pages/AdminPresaleActivityPage.vue'
import AdminMarketingPage from '@/pages/AdminMarketingPage.vue'
import AdminTracePage from '@/pages/AdminTracePage.vue'
import TraceVerifyPage from '@/pages/TraceVerifyPage.vue'
import TracePage from '@/pages/TracePage.vue'
import AdminPresaleOrderPage from '@/pages/AdminPresaleOrderPage.vue'
import AdminPresaleTaskLogPage from '@/pages/AdminPresaleTaskLogPage.vue'
import AdminPaymentFlowPage from '@/pages/AdminPaymentFlowPage.vue'
import PresalePage from '@/pages/PresalePage.vue'
import MerchantLayout from '@/layout/MerchantLayout.vue'
import MerchantApplyPage from '@/pages/MerchantApplyPage.vue'
import MerchantProductPage from '@/pages/MerchantProductPage.vue'
import MerchantStockPage from '@/pages/MerchantStockPage.vue'
import MerchantOrderPage from '@/pages/MerchantOrderPage.vue'
import MerchantRefundPage from '@/pages/MerchantRefundPage.vue'
import MerchantStatPage from '@/pages/MerchantStatPage.vue'
import MerchantReviewPage from '@/pages/MerchantReviewPage.vue'
import MerchantTracePage from '@/pages/MerchantTracePage.vue'
import MerchantPresalePage from '@/pages/MerchantPresalePage.vue'
import MerchantStoryPage from '@/pages/MerchantStoryPage.vue'
import FarmerProfilePage from '@/pages/FarmerProfilePage.vue'
import TopicPage from '@/pages/TopicPage.vue'
import AdminArticleAuditPage from '@/pages/AdminArticleAuditPage.vue'
import AdminTopicPage from '@/pages/AdminTopicPage.vue'
import AdminHarvestPage from '@/pages/AdminHarvestPage.vue'
import MerchantHarvestPage from '@/pages/MerchantHarvestPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: '首页',
      meta: { title: '首页' },
      component: HomePage,
    },
    {
      path: '/article',
      name: '平台公告',
      meta: { title: '平台公告', hideInMenu: true },
      component: ArticleListPage,
    },
    {
      path: '/article/detail',
      name: '公告详情',
      meta: { title: '公告详情', hideInMenu: true },
      component: ArticleDetailPage,
    },
    {
      path: '/product/detail',
      name: '商品详情',
      meta: { title: '商品详情', hideInMenu: true },
      component: ProductDetailPage,
    },
    {
      path: '/cart',
      name: '购物车',
      meta: { title: '购物车' },
      component: CartPage,
    },
    {
      path: '/order/confirm',
      name: '订单确认',
      meta: { title: '订单确认', hideInMenu: true },
      component: OrderConfirmPage,
    },
    {
      path: '/order/detail',
      name: '订单详情',
      meta: { title: '订单详情', hideInMenu: true },
      component: OrderDetailPage,
    },
    {
      path: '/user/login',
      name: '登录',
      meta: { title: '登录', hideInMenu: true },
      component: UserLoginPage,
    },
    {
      path: '/user/register',
      name: '注册',
      meta: { title: '注册', hideInMenu: true },
      component: UserRegisterPage,
    },
    {
      path: '/user/reset',
      name: '找回密码',
      meta: { title: '找回密码', hideInMenu: true },
      component: UserResetPage,
    },
    {
      path: '/trace',
      name: '一果一码验真',
      meta: { title: '一果一码验真', hideInMenu: true },
      component: TracePage,
    },
    {
      path: '/t/:code',
      name: '溯源验真',
      meta: { title: '溯源验真', hideInMenu: true },
      component: TraceVerifyPage,
    },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { title: '管理后台', hideInMenu: true },
      children: [
        {
          path: '',
          name: '系统管理',
          meta: { title: '系统管理', hideInMenu: true },
          component: AdminPage,
        },
        {
          path: 'catalog',
          name: '商品类目',
          meta: { title: '商品类目', hideInMenu: true },
          component: AdminCatalogPage,
        },
        {
          path: 'order',
          name: '订单管理',
          meta: { title: '订单管理', hideInMenu: true },
          component: AdminOrderListPage,
        },
        {
          path: 'refund',
          name: '退款审核',
          meta: { title: '退款审核', hideInMenu: true },
          component: AdminRefundAuditPage,
        },
        {
          path: 'freight',
          name: '运费模板',
          meta: { title: '运费模板', hideInMenu: true },
          component: AdminFreightListPage,
        },
        {
          path: 'presale',
          name: '预售配置',
          meta: { title: '预售配置', hideInMenu: true },
          component: AdminPresaleActivityPage,
        },
        {
          path: 'trace',
          name: '溯源管理',
          meta: { title: '溯源管理', hideInMenu: true },
          component: AdminTracePage,
        },
        {
          path: 'marketing',
          name: '营销管理',
          meta: { title: '营销管理', hideInMenu: true },
          component: AdminMarketingPage,
        },
        {
          path: 'presale-order',
          name: '预售订单',
          meta: { title: '预售订单', hideInMenu: true },
          component: AdminPresaleOrderPage,
        },
        {
          path: 'presale-task',
          name: '预售关单日志',
          meta: { title: '预售关单日志', hideInMenu: true },
          component: AdminPresaleTaskLogPage,
        },
        {
          path: 'payment',
          name: '支付流水',
          meta: { title: '支付流水', hideInMenu: true },
          component: AdminPaymentFlowPage,
        },
        {
          path: 'article',
          name: '内容审核',
          meta: { title: '内容审核', hideInMenu: true },
          component: AdminArticleAuditPage,
        },
        {
          path: 'topic',
          name: '采摘季专题',
          meta: { title: '采摘季专题', hideInMenu: true },
          component: AdminTopicPage,
        },
        {
          path: 'harvest',
          name: '产销行情',
          meta: { title: '产销行情', hideInMenu: true },
          component: AdminHarvestPage,
        },
      ],
    },
    {
      path: '/presale',
      name: '采摘季预售',
      meta: { title: '采摘季预售' },
      component: PresalePage,
    },
    {
      path: '/promotion',
      name: '营销活动',
      meta: { title: '营销活动', hideInMenu: true },
      component: PromotionPage,
    },
    {
      path: '/farmer/profile',
      name: '农户主页',
      meta: { title: '农户主页', hideInMenu: true },
      component: FarmerProfilePage,
    },
    {
      path: '/topic',
      name: '采摘季专题',
      meta: { title: '采摘季专题', hideInMenu: true },
      component: TopicPage,
    },
    {
      path: '/user/profile',
      name: '个人中心',
      meta: { title: '个人中心' },
      component: UserProfilePage,
    },
    {
      path: '/merchant',
      component: MerchantLayout,
      meta: { title: '商家后台', hideInMenu: true },
      redirect: '/merchant/apply',
      children: [
        {
          path: 'apply',
          name: '入驻资料',
          meta: { title: '入驻资料', hideInMenu: true },
          component: MerchantApplyPage,
        },
        {
          path: 'product',
          name: '商家商品',
          meta: { title: '商品管理', hideInMenu: true },
          component: MerchantProductPage,
        },
        {
          path: 'stock',
          name: '现货库存',
          meta: { title: '现货库存', hideInMenu: true },
          component: MerchantStockPage,
        },
        {
          path: 'order',
          name: '商家订单',
          meta: { title: '现货订单', hideInMenu: true },
          component: MerchantOrderPage,
        },
        {
          path: 'refund',
          name: '退款处理',
          meta: { title: '退款处理', hideInMenu: true },
          component: MerchantRefundPage,
        },
        {
          path: 'stat',
          name: '经营统计',
          meta: { title: '经营统计', hideInMenu: true },
          component: MerchantStatPage,
        },
        {
          path: 'harvest',
          name: '采摘余量',
          meta: { title: '采摘余量', hideInMenu: true },
          component: MerchantHarvestPage,
        },
        {
          path: 'review',
          name: '评价回复',
          meta: { title: '评价回复', hideInMenu: true },
          component: MerchantReviewPage,
        },
        {
          path: 'trace',
          name: '溯源建档',
          meta: { title: '溯源建档', hideInMenu: true },
          component: MerchantTracePage,
        },
        {
          path: 'presale',
          name: '预售供货',
          meta: { title: '预售供货', hideInMenu: true },
          component: MerchantPresalePage,
        },
        {
          path: 'story',
          name: '农户故事',
          meta: { title: '农户故事', hideInMenu: true },
          component: MerchantStoryPage,
        },
      ],
    },
  ],
})

export default router
