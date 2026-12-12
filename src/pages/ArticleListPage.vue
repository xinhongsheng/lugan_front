<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { listOpenArticleVoByPage } from '@/api/articleController'
import {
  ARTICLE_TYPE_ENUM,
  ARTICLE_TYPE_KNOWLEDGE,
  ARTICLE_TYPE_MAP,
  ARTICLE_TYPE_NEWS,
  ARTICLE_TYPE_NOTICE,
  ARTICLE_TYPE_ORIGIN,
  ARTICLE_TYPE_STORY,
} from '@/constants/article'
import { AREA_OPTIONS } from '@/constants/area'
import { fileUrl } from '@/utils/fileUrl'
import { goBack, historyPathname } from '@/utils/goBack'
import { dayText } from '@/utils/merchantFormat'
import originDapu from '@/assets/origin-dapu.jpg'
import originPenghu from '@/assets/origin-penghu.jpg'

type ArticleType = (typeof ARTICLE_TYPE_ENUM)[number]

const TYPE_LEAD: Record<ArticleType, string> = {
  notice: '购物、支付、配送与售后说明，都在这里。',
  news: '永春芦柑产区的产业动态与平台进展。',
  origin: '核心产区的地理风土与果品特色。',
  knowledge: '从开花到采收，读懂一颗永春芦柑。',
  story: '果园里的人，和一年到头的劳作。',
}

const TYPE_MARK: Record<ArticleType, string> = {
  notice: '告',
  news: '讯',
  origin: '源',
  knowledge: '知',
  story: '人',
}

const TYPE_ART: Record<ArticleType, string> = {
  notice: originPenghu,
  news: originDapu,
  origin: originDapu,
  knowledge: originDapu,
  story: originPenghu,
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const rows = ref<API.ArticleVO[]>([])
const total = ref(0)
const query = reactive<API.ArticleQueryRequest>({
  current: 1,
  pageSize: 10,
  articleType: ARTICLE_TYPE_NOTICE,
})

function resolveType(): ArticleType {
  const value = route.query.type
  if (typeof value === 'string' && ARTICLE_TYPE_ENUM.includes(value as ArticleType)) {
    return value as ArticleType
  }
  return ARTICLE_TYPE_NOTICE
}

const currentType = computed(() => resolveType())
const pageTitle = computed(() => ARTICLE_TYPE_MAP[currentType.value])
const typeLead = computed(() => TYPE_LEAD[currentType.value])
const emptyMark = computed(() => TYPE_MARK[currentType.value])
const mastArt = computed(() => TYPE_ART[currentType.value])
const emptyText = computed(() => {
  if (currentType.value === ARTICLE_TYPE_NEWS) {
    return '暂无已发布资讯'
  }
  if (currentType.value === ARTICLE_TYPE_ORIGIN) {
    return '暂无已发布产地介绍'
  }
  if (currentType.value === ARTICLE_TYPE_KNOWLEDGE) {
    return '暂无已发布产地科普'
  }
  if (currentType.value === ARTICLE_TYPE_STORY) {
    return '暂无已发布农户故事'
  }
  return '暂无已发布公告'
})
const summaryFallback = computed(() => {
  if (currentType.value === ARTICLE_TYPE_NEWS) {
    return '查看资讯正文'
  }
  if (currentType.value === ARTICLE_TYPE_ORIGIN) {
    return '查看产地介绍'
  }
  if (currentType.value === ARTICLE_TYPE_KNOWLEDGE) {
    return '查看科普正文'
  }
  if (currentType.value === ARTICLE_TYPE_STORY) {
    return '查看故事正文'
  }
  return '查看公告正文'
})

function search() {
  query.current = 1
  load()
}

function resetQuery() {
  query.areaCode = undefined
  query.pickSeason = undefined
  search()
}

function checkPickSeason() {
  if (!query.pickSeason) {
    return true
  }
  if (!/^\d{4}$/.test(query.pickSeason)) {
    message.warning('采摘季请填写 4 位年份，如 2026')
    return false
  }
  return true
}

function submitQuery() {
  if (!checkPickSeason()) {
    return
  }
  search()
}

async function load() {
  loading.value = true
  try {
    const response = await listOpenArticleVoByPage(query)
    if (response.data.code !== 0) {
      message.error(response.data.message || '内容加载失败')
      rows.value = []
      total.value = 0
      return
    }
    rows.value = response.data.data?.list ?? []
    total.value = Number(response.data.data?.total ?? 0)
  } finally {
    loading.value = false
  }
}

function openDetail(id?: string) {
  if (!id) {
    return
  }
  router.push({ path: '/article/detail', query: { id, type: currentType.value } })
}

/**
 * 返回上一层。正常回到进入列表前的页面；若上一页是刚看过的公告详情，则回首页。
 */
function leaveList() {
  if (historyPathname(window.history.state?.back) === '/article/detail') {
    void router.push('/')
    return
  }
  goBack(router, '/')
}

function coverMark(item: API.ArticleVO) {
  return (item.title || '柑').trim().slice(0, 1)
}

function onPage(page: number) {
  query.current = page
  load()
}

watch(
  () => route.query.type,
  () => {
    query.current = 1
    query.articleType = resolveType()
    query.areaCode = undefined
    query.pickSeason = undefined
    load()
  },
  { immediate: true },
)
</script>

<template>
  <main id="article-list-page" :data-type="currentType">
    <header class="mast">
      <div class="mast-copy">
        <button type="button" class="back" @click="leaveList">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          返回上一层
        </button>
        <h1>{{ pageTitle }}</h1>
        <p class="lead">{{ typeLead }}</p>
      </div>
      <div class="mast-art" aria-hidden="true">
        <img :src="mastArt" alt="" />
      </div>
    </header>

    <section class="toolbar">
      <div class="toolbar-title">
        <h2>最新发布</h2>
        <span>共 {{ total }} 篇</span>
      </div>
      <div class="filters">
        <a-select v-model:value="query.areaCode" allow-clear placeholder="全部乡镇" style="width: 132px">
          <a-select-option v-for="item in AREA_OPTIONS" :key="item.value" :value="item.value">
            {{ item.label }}
          </a-select-option>
        </a-select>
        <a-input
          v-model:value="query.pickSeason"
          allow-clear
          :maxlength="4"
          placeholder="采摘季，如 2026"
          style="width: 168px"
          @press-enter="submitQuery"
        />
        <a-button type="primary" @click="submitQuery">查询</a-button>
        <a-button @click="resetQuery">重置</a-button>
      </div>
    </section>

    <div v-if="loading" class="loading-list" aria-hidden="true">
      <div v-for="index in 3" :key="index" class="loading-row">
        <a-skeleton active :title="false" :paragraph="{ rows: 2 }" />
      </div>
    </div>

    <div v-else-if="rows.length === 0" class="empty">
      <span class="empty-mark" aria-hidden="true">{{ emptyMark }}</span>
      <h2>{{ emptyText }}</h2>
      <p>换个乡镇或采摘季再试试。</p>
      <a-button @click="resetQuery">清除筛选</a-button>
    </div>

    <template v-else>
      <ul class="feed">
        <li v-for="item in rows" :key="item.id">
          <button type="button" class="entry" @click="openDetail(item.id)">
            <span class="entry-copy">
              <span class="entry-meta">
                <span v-if="item.areaName">{{ item.areaName }}</span>
                <span v-if="item.merchantName">{{ item.merchantName }}</span>
                <time>{{ dayText(item.createTime) }}</time>
              </span>
              <span class="entry-title">{{ item.title }}</span>
              <span class="entry-summary">{{ item.summary || summaryFallback }}</span>
              <span class="entry-more">
                阅读全文
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
            </span>
            <span class="entry-cover">
              <img
                v-if="item.coverUrl"
                :src="fileUrl(item.coverUrl)"
                :alt="item.title || '内容封面'"
                loading="lazy"
              />
              <span v-else class="cover-mark" aria-hidden="true">{{ coverMark(item) }}</span>
            </span>
          </button>
        </li>
      </ul>

      <div v-if="total > Number(query.pageSize)" class="pager">
        <a-pagination
          :current="query.current"
          :page-size="Number(query.pageSize)"
          :total="total"
          :show-size-changer="false"
          @change="onPage"
        />
      </div>
    </template>
  </main>
</template>

<style scoped>
#article-list-page {
  color: var(--ink);
}

.mast {
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr);
  min-height: 288px;
  overflow: hidden;
  background: var(--paper);
  border-radius: var(--radius);
}

.mast-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(24px, 4vw, 44px);
}

.back {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  margin-bottom: clamp(20px, 3vw, 32px);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: var(--step-small);
  cursor: pointer;
  transition: color 0.2s var(--ease-out);
}

.back:hover {
  color: var(--ink);
}

.back svg {
  width: 14px;
  height: 14px;
}

.mast h1 {
  max-width: 12em;
  margin: 0;
  font-size: clamp(2.25rem, 1.5rem + 2.6vw, 3.5rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.04;
  text-wrap: balance;
}

.lead {
  max-width: 34em;
  margin: 14px 0 0;
  color: var(--muted);
  font-size: var(--step-body);
  line-height: 1.65;
}

.mast-art {
  position: relative;
  min-height: 220px;
}

.mast-art img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-top: clamp(28px, 4vw, 40px);
  padding-bottom: 14px;
  border-bottom: 1px solid var(--field-2);
}

.toolbar-title {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.toolbar-title h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.toolbar-title span {
  color: var(--muted);
  font-size: var(--step-small);
  font-variant-numeric: tabular-nums;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.feed {
  margin: 0;
  padding: 0;
  list-style: none;
}

.feed li + li {
  border-top: 1px solid var(--field-2);
}

.entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 240px;
  gap: clamp(16px, 3vw, 32px);
  width: 100%;
  padding: clamp(18px, 2.6vw, 26px) 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.entry-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.entry-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.entry-meta span + span {
  padding-left: 10px;
  border-left: 1px solid var(--field-2);
}

.entry-meta time {
  margin-left: auto;
}

.entry-title {
  color: var(--ink);
  font-size: clamp(1.125rem, 1rem + 0.6vw, 1.375rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.35;
  text-wrap: balance;
  transition: color 0.2s var(--ease-out);
}

.entry:hover .entry-title {
  text-decoration: underline;
  text-decoration-color: var(--accent);
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}

.entry-summary {
  display: -webkit-box;
  max-width: 62ch;
  overflow: hidden;
  color: var(--muted);
  font-size: var(--step-small);
  line-height: 1.7;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.entry-more {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  margin-top: 2px;
  color: var(--ink);
  font-size: 13px;
  font-weight: 500;
}

.entry-more svg {
  width: 14px;
  height: 14px;
  transition: transform 0.25s var(--ease-out);
}

.entry:hover .entry-more svg {
  transform: translateX(3px);
}

.entry-cover {
  position: relative;
  align-self: center;
  width: 100%;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: var(--paper);
  border-radius: var(--radius);
}

.entry-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--ease-out);
}

.entry:hover .entry-cover img {
  transform: scale(1.04);
}

.cover-mark {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: #b08a4a;
  background: #fbf0dc;
  font-size: 2.5rem;
  font-weight: 600;
}

#article-list-page[data-type='knowledge'] .cover-mark {
  color: #6f8350;
  background: #eef3e4;
}

#article-list-page[data-type='story'] .cover-mark {
  color: #a4724f;
  background: #f7ece1;
}

#article-list-page[data-type='notice'] .cover-mark {
  color: #b46a1e;
  background: #fff3e0;
}

#article-list-page[data-type='news'] .cover-mark {
  color: #4f6f7f;
  background: #edf3f5;
}

.loading-row {
  padding: 22px 0;
  border-bottom: 1px solid var(--field-2);
}

.empty {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: clamp(48px, 8vw, 88px) 16px;
  text-align: center;
}

.empty-mark {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 8px;
  border: 1px solid var(--field-2);
  border-radius: 50%;
  color: var(--muted);
  font-size: 20px;
}

.empty h2 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.empty p {
  margin: 0 0 10px;
  color: var(--muted);
  font-size: var(--step-small);
}

.pager {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--field-2);
}

@media (max-width: 860px) {
  .mast {
    grid-template-columns: 1fr;
  }

  .mast-art {
    min-height: 180px;
  }

  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .entry {
    grid-template-columns: minmax(0, 1fr) 148px;
  }
}

@media (max-width: 620px) {
  .entry {
    grid-template-columns: 1fr;
  }

  .entry-cover {
    order: -1;
    aspect-ratio: 16 / 9;
  }

  .entry-meta time {
    margin-left: 0;
  }

  .filters {
    width: 100%;
  }

  .filters :deep(.ant-select),
  .filters :deep(.ant-input-affix-wrapper) {
    width: 100% !important;
  }
}
</style>
