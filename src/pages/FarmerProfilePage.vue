<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { getFarmerProfile } from '@/api/merchantController'
import { fileUrl } from '@/utils/fileUrl'
import { goBack } from '@/utils/goBack'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const missing = ref(false)
const profile = ref<API.FarmerProfileVO>({})

function merchantId() {
  const value = route.query.merchantId
  return typeof value === 'string' ? value : ''
}

function orchardImages(): string[] {
  const raw = profile.value.orchardImages || ''
  return raw.split(',').map((item) => item.trim()).filter(Boolean)
}

function shortDate(value?: string) {
  if (!value) {
    return ''
  }
  return value.slice(0, 10)
}

function openArticle(id?: string) {
  if (!id) {
    return
  }
  router.push({ path: '/article/detail', query: { id, type: 'story' } })
}

function openProduct(id?: string) {
  if (!id) {
    return
  }
  router.push({ path: '/product/detail', query: { id } })
}

async function load() {
  const id = merchantId()
  if (!id) {
    missing.value = true
    return
  }
  loading.value = true
  missing.value = false
  try {
    const response = await getFarmerProfile({ merchantId: id })
    if (response.data.code !== 0 || !response.data.data) {
      missing.value = true
      profile.value = {}
      message.error(response.data.message || '农户不存在')
      return
    }
    profile.value = response.data.data
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <main id="farmer-profile-page">
    <header class="head">
      <button type="button" class="back" @click="goBack(router, '/')">返回上一层</button>
      <h1>{{ profile.shopName || '农户主页' }}</h1>
    </header>

    <a-spin :spinning="loading">
      <a-empty v-if="missing" description="农户不存在或未通过审核" />
      <template v-else-if="profile.merchantId">
        <section class="card profile">
          <div class="profile-head">
            <div class="avatar">{{ (profile.farmerName || '农').slice(0, 1) }}</div>
            <div>
              <h2>{{ profile.farmerName || '—' }}</h2>
              <p>{{ profile.areaName || profile.areaCode || '永春' }} · {{ profile.shopName || '' }}</p>
            </div>
          </div>
          <ul class="facts">
            <li><span>种植年限</span><b>{{ profile.plantYears ? `${profile.plantYears} 年` : '—' }}</b></li>
            <li><span>种植面积</span><b>{{ profile.plantArea || '—' }}</b></li>
            <li><span>主营规格</span><b>{{ profile.mainSpec || '—' }}</b></li>
            <li><span>产地地址</span><b>{{ profile.address || '—' }}</b></li>
          </ul>
          <div v-if="orchardImages().length" class="gallery">
            <a-image
              v-for="(img, index) in orchardImages()"
              :key="index"
              :width="160"
              :src="fileUrl(img)"
              alt="果园实拍"
            />
          </div>
        </section>

        <section class="card">
          <h3>农户故事</h3>
          <a-empty v-if="!profile.storyList?.length" description="暂无已发布故事" />
          <ul v-else class="story-list">
            <li v-for="item in profile.storyList" :key="item.id">
              <button type="button" @click="openArticle(item.id)">
                <strong>{{ item.title }}</strong>
                <span>{{ item.summary || '查看故事正文' }}</span>
                <time>{{ shortDate(item.createTime) }}</time>
              </button>
            </li>
          </ul>
        </section>

        <section class="card">
          <h3>在售商品</h3>
          <a-empty v-if="!profile.productList?.length" description="暂无在售商品" />
          <ul v-else class="product-list">
            <li v-for="item in profile.productList" :key="item.id">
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

        <section v-if="profile.batchList?.length" class="card">
          <h3>采摘批次</h3>
          <ul class="batch-list">
            <li v-for="item in profile.batchList" :key="item.batchNo">
              <b>{{ item.batchNo }}</b>
              <span>{{ item.originPlace || '' }} · {{ shortDate(item.pickDate) }}</span>
            </li>
          </ul>
        </section>
      </template>
    </a-spin>
  </main>
</template>

<style scoped>
#farmer-profile-page {
  max-width: 880px;
  margin: 24px auto;
  padding: 0 16px 40px;
}

.head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.back {
  border: 0;
  background: transparent;
  color: #e8870a;
  font: inherit;
  cursor: pointer;
}

.head h1 {
  margin: 0;
  color: #333;
  font-size: 24px;
}

.card {
  margin-top: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
}

.card h3 {
  margin: 0 0 12px;
  color: #333;
  font-size: 16px;
}

.profile-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.avatar {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #e8870a;
  color: #fff;
  font-size: 24px;
}

.profile-head h2 {
  margin: 0;
  color: #333;
  font-size: 20px;
}

.profile-head p {
  margin: 4px 0 0;
  color: #888;
  font-size: 13px;
}

.facts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.facts li {
  display: flex;
  justify-content: space-between;
  padding: 10px 12px;
  background: #fafafa;
  border-radius: 6px;
}

.facts span {
  color: #888;
  font-size: 13px;
}

.facts b {
  color: #333;
  font-size: 14px;
}

.gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.story-list,
.product-list,
.batch-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.story-list li + li {
  border-top: 1px dashed #f0f0f0;
}

.story-list button {
  display: grid;
  width: 100%;
  padding: 12px 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.story-list strong {
  color: #333;
  font-size: 15px;
}

.story-list span {
  margin-top: 4px;
  color: #888;
  font-size: 13px;
}

.story-list time {
  margin-top: 6px;
  color: #bbb;
  font-size: 12px;
}

.story-list button:hover strong {
  color: #e8870a;
}

.product-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.product-list button {
  display: flex;
  gap: 12px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.product-list img {
  width: 96px;
  height: 96px;
  border-radius: 8px;
  object-fit: cover;
}

.product-list strong {
  display: block;
  color: #333;
  font-size: 15px;
}

.product-list span {
  display: block;
  margin-top: 4px;
  color: #888;
  font-size: 12px;
}

.product-list b {
  display: block;
  margin-top: 6px;
  color: #e8870a;
  font-size: 15px;
}

.batch-list li {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-top: 1px dashed #f0f0f0;
}

.batch-list li:first-child {
  border-top: 0;
}

.batch-list b {
  color: #333;
  font-size: 14px;
}

.batch-list span {
  color: #888;
  font-size: 13px;
}

@media (max-width: 640px) {
  .facts,
  .product-list {
    grid-template-columns: 1fr;
  }
}
</style>
