<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { getArticleVoById } from '@/api/articleController'
import { ARTICLE_TYPE_ENUM, ARTICLE_TYPE_MAP, ARTICLE_TYPE_NOTICE } from '@/constants/article'
import { historyPathname } from '@/utils/goBack'
import { fileUrl } from '@/utils/fileUrl'
import { minuteText } from '@/utils/merchantFormat'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const missing = ref(false)
const article = ref<API.ArticleDetailVO>({})

function resolveType(value?: string) {
  if (value && ARTICLE_TYPE_ENUM.includes(value as (typeof ARTICLE_TYPE_ENUM)[number])) {
    return value as (typeof ARTICLE_TYPE_ENUM)[number]
  }
  return ARTICLE_TYPE_NOTICE
}

const typeLabel = computed(() => ARTICLE_TYPE_MAP[resolveType(article.value.articleType || String(route.query.type || ''))])

/**
 * 回到资讯列表。从列表进来则退回原列表，避免再压一层，导致列表上的「返回上一层」退回详情。
 */
function backToList() {
  const type = resolveType(article.value.articleType || String(route.query.type || ''))
  if (historyPathname(window.history.state?.back) === '/article') {
    router.back()
    return
  }
  void router.replace({ path: '/article', query: { type } })
}

function openTraceVerify() {
  router.push({ path: '/trace' })
}

function openFarmer(merchantId?: string) {
  if (!merchantId) {
    return
  }
  router.push({ path: '/farmer/profile', query: { merchantId } })
}

function openProduct(id?: string) {
  if (!id) {
    return
  }
  router.push({ path: '/product/detail', query: { id } })
}

async function load() {
  const id = typeof route.query.id === 'string' ? route.query.id : ''
  if (!id) {
    missing.value = true
    article.value = {}
    return
  }
  loading.value = true
  missing.value = false
  try {
    const response = await getArticleVoById({ id })
    if (response.data.code !== 0 || !response.data.data) {
      missing.value = true
      article.value = {}
      message.error(response.data.message || '内容不存在')
      return
    }
    article.value = response.data.data
  } finally {
    loading.value = false
  }
}

watch(() => route.query.id, load, { immediate: true })
</script>

<template>
  <main id="article-detail-page">
    <button type="button" class="back" @click="backToList">返回列表</button>
    <a-spin :spinning="loading">
      <a-empty v-if="missing" description="内容不存在或已下架" />
      <template v-else-if="article.id">
        <article class="body">
          <p>{{ typeLabel }}</p>
          <h1>{{ article.title }}</h1>
          <time>{{ minuteText(article.createTime) }}</time>
          <img v-if="article.coverUrl" :src="fileUrl(article.coverUrl)" :alt="article.title || '封面'" />
          <p v-if="article.summary" class="summary">{{ article.summary }}</p>
          <div class="content">{{ article.content }}</div>
        </article>

        <section v-if="article.merchantId" class="farmer">
          <span>供货农户</span>
          <button type="button" @click="openFarmer(article.merchantId)">
            {{ article.merchantName || '查看农户' }}
            <em v-if="article.areaName"> · {{ article.areaName }}</em>
            <b>进入农户主页</b>
          </button>
        </section>

        <section v-if="article.batchId" class="panel">
          <h2>
            关联批次
            <em v-if="article.batchSoldOut" class="sold-out">{{ article.batchTip || '本季已售完' }}</em>
          </h2>
          <ul v-if="article.batchList?.length">
            <li v-for="item in article.batchList" :key="item.batchNo">
              <b>{{ item.batchNo }}</b>
              <span>{{ item.originPlace || '' }} · {{ (item.pickDate || '').slice(0, 10) }}</span>
            </li>
          </ul>
          <p v-else class="batch-missing">批次资料暂不可用，正文不受影响。</p>
        </section>

        <section v-if="article.productList?.length" class="panel">
          <h2>该农户在售商品</h2>
          <ul class="products">
            <li v-for="item in article.productList" :key="item.id">
              <button type="button" @click="openProduct(item.id)">
                <img v-if="item.coverUrl" :src="fileUrl(item.coverUrl)" :alt="item.name || '商品'" />
                <div>
                  <strong>{{ item.name }}</strong>
                  <span>{{ item.origin || '' }} {{ item.spec || '' }}</span>
                  <b>¥{{ item.price }}</b>
                </div>
              </button>
            </li>
          </ul>
        </section>

        <button type="button" class="trace-entry" @click="openTraceVerify">
          手里有溯源码？去验真
        </button>
      </template>
    </a-spin>
  </main>
</template>

<style scoped>
#article-detail-page {
  max-width: 880px;
  margin: 24px auto;
  padding: 0 16px 40px;
}

.back {
  margin-bottom: 12px;
  border: 0;
  background: transparent;
  color: #e8870a;
  font: inherit;
  cursor: pointer;
}

.body {
  padding: 28px 28px 36px;
  background: #fff;
  border-radius: 8px;
}

.body > p {
  margin: 0;
  color: #e8870a;
  font-size: 13px;
}

h1 {
  margin: 8px 0 0;
  color: #333;
  font-size: 28px;
  line-height: 1.4;
}

time {
  display: block;
  margin-top: 10px;
  color: #bbb;
  font-size: 13px;
}

img {
  display: block;
  width: 100%;
  max-height: 360px;
  margin-top: 18px;
  object-fit: cover;
  border-radius: 8px;
}

.summary {
  margin: 18px 0 0;
  color: #666;
  font-size: 15px;
  line-height: 1.7;
}

.content {
  margin-top: 18px;
  color: #333;
  font-size: 16px;
  line-height: 1.9;
  white-space: pre-wrap;
  word-break: break-word;
}

.farmer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding: 16px 18px;
  background: #fff7e8;
  border-radius: 8px;
}

.farmer > span {
  color: #8a4b08;
  font-size: 13px;
}

.farmer button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  background: transparent;
  color: #8a4b08;
  font: inherit;
  cursor: pointer;
}

.farmer em {
  font-style: normal;
  color: #b06b1c;
}

.farmer b {
  color: #e8870a;
  font-weight: 500;
}

.panel {
  margin-top: 16px;
  padding: 18px;
  background: #fff;
  border-radius: 8px;
}

.panel h2 {
  margin: 0 0 12px;
  color: #333;
  font-size: 16px;
}

.sold-out {
  margin-left: 8px;
  padding: 2px 8px;
  background: #fff1f0;
  border-radius: 10px;
  color: #cf1322;
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
}

.batch-missing {
  margin: 0;
  color: #999;
  font-size: 13px;
}

.trace-entry {
  display: block;
  width: 100%;
  margin-top: 16px;
  padding: 14px;
  border: 1px dashed #e8870a;
  border-radius: 8px;
  background: #fffaf2;
  color: #8a4b08;
  font: inherit;
  cursor: pointer;
}

.panel ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.panel li {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-top: 1px dashed #f0f0f0;
}

.panel li:first-child {
  border-top: 0;
}

.panel li b {
  color: #333;
  font-size: 14px;
}

.panel li span {
  color: #888;
  font-size: 13px;
}

.products {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.products button {
  display: flex;
  gap: 12px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.products img {
  width: 80px;
  height: 80px;
  margin: 0;
  border-radius: 6px;
  object-fit: cover;
}

.products strong {
  display: block;
  color: #333;
  font-size: 14px;
}

.products span {
  display: block;
  margin-top: 4px;
  color: #888;
  font-size: 12px;
}

.products b {
  display: block;
  margin-top: 6px;
  color: #e8870a;
  font-size: 14px;
}

@media (max-width: 640px) {
  .products {
    grid-template-columns: 1fr;
  }
}
</style>
