<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { getTopicVoById } from '@/api/topicController'
import { ARTICLE_TYPE_KNOWLEDGE } from '@/constants/article'
import { fileUrl } from '@/utils/fileUrl'
import { goBack } from '@/utils/goBack'
import { dayText } from '@/utils/merchantFormat'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const missing = ref(false)
const topic = ref<API.TopicVO>({})

function openArticle(id?: string) {
  if (!id) {
    return
  }
  router.push({ path: '/article/detail', query: { id, type: ARTICLE_TYPE_KNOWLEDGE } })
}

function openPresale() {
  router.push({ path: '/presale' })
}

async function load() {
  const id = typeof route.query.id === 'string' ? route.query.id : ''
  if (!id) {
    missing.value = true
    topic.value = {}
    return
  }
  loading.value = true
  missing.value = false
  try {
    const response = await getTopicVoById({ id })
    if (response.data.code !== 0 || !response.data.data) {
      missing.value = true
      topic.value = {}
      message.error(response.data.message || '专题不存在')
      return
    }
    topic.value = response.data.data
  } finally {
    loading.value = false
  }
}

watch(() => route.query.id, load, { immediate: true })
</script>

<template>
  <main id="topic-page">
    <header class="head">
      <button type="button" class="back" @click="goBack(router, '/')">返回上一层</button>
    </header>
    <a-spin :spinning="loading">
      <a-empty v-if="missing" description="专题不存在或已下线" />
      <template v-else-if="topic.id">
        <section class="hero">
          <img v-if="topic.coverUrl" :src="fileUrl(topic.coverUrl)" :alt="topic.title || '专题封面'" />
          <h1>{{ topic.title }}</h1>
          <p v-if="topic.summary">{{ topic.summary }}</p>
        </section>

        <section class="block">
          <h2>专题内容</h2>
          <a-empty v-if="!topic.articleList?.length" description="暂无内容" />
          <ul v-else class="article-list">
            <li v-for="item in topic.articleList" :key="item.id">
              <button type="button" @click="openArticle(item.id)">
                <strong>{{ item.title }}</strong>
                <span>{{ item.summary || '查看正文' }}</span>
              </button>
            </li>
          </ul>
        </section>

        <section v-if="topic.batchList?.length" class="block">
          <h2>在售批次</h2>
          <ul class="batch-list">
            <li v-for="item in topic.batchList" :key="item.id">
              <button type="button" @click="openPresale">
                <b>{{ item.title || item.batchCode || '—' }}</b>
                <span>开摘 {{ dayText(item.openPickDate) }} · 剩余 {{ item.remainStock ?? 0 }} 份</span>
              </button>
            </li>
          </ul>
        </section>
      </template>
    </a-spin>
  </main>
</template>

<style scoped>
#topic-page {
  max-width: 880px;
  margin: 24px auto;
  padding: 0 16px 40px;
}

.head {
  margin-bottom: 12px;
}

.back {
  border: 0;
  background: transparent;
  color: #e8870a;
  font: inherit;
  cursor: pointer;
}

.hero {
  padding: 24px;
  background: #fff;
  border-radius: 8px;
}

.hero img {
  display: block;
  width: 100%;
  max-height: 320px;
  object-fit: cover;
  border-radius: 8px;
}

.hero h1 {
  margin: 16px 0 0;
  color: #333;
  font-size: 26px;
}

.hero p {
  margin: 10px 0 0;
  color: #666;
  font-size: 15px;
  line-height: 1.7;
}

.block {
  margin-top: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
}

.block h2 {
  margin: 0 0 12px;
  color: #333;
  font-size: 16px;
}

.article-list,
.batch-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.article-list li + li {
  border-top: 1px dashed #f0f0f0;
}

.article-list button,
.batch-list button {
  display: grid;
  width: 100%;
  padding: 12px 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.article-list strong {
  color: #333;
  font-size: 15px;
}

.article-list span {
  margin-top: 4px;
  color: #888;
  font-size: 13px;
}

.article-list button:hover strong {
  color: #e8870a;
}

.batch-list li + li {
  border-top: 1px dashed #f0f0f0;
}

.batch-list b {
  color: #333;
  font-size: 15px;
}

.batch-list span {
  margin-top: 4px;
  color: #888;
  font-size: 13px;
}
</style>
