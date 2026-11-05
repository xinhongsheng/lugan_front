<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { listMerchantReview, replyReview } from '@/api/reviewController'
import { fileUrl } from '@/utils/fileUrl'
import { downloadCsv } from '@/utils/csvExport'
import { minuteText, splitUrls } from '@/utils/merchantFormat'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPager from '@/components/MerchantPager.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const saving = ref(false)
const rows = ref<API.ReviewVO[]>([])
const total = ref(0)
const query = reactive<API.ReviewMerchantQueryRequest>({ current: 1, pageSize: 8 })
const filter = reactive({ productName: '', score: '', replyStatus: '' })
const selectedId = ref<string>()
const draft = ref('')

const SCORES = ['5', '4', '3', '2', '1']

const finding = computed(() => {
  const pending = rows.value.filter((item) => !item.replyContent).length
  return pending === 0 ? '这一页评价都已回复。' : `${pending} 条评价还没有商家回复。`
})

const current = computed(() => rows.value.find((item) => item.id === selectedId.value))
const photos = computed(() => splitUrls(current.value?.imageUrls))
const replied = computed(() => Boolean(current.value?.replyContent))

function statusText(item: API.ReviewVO) {
  return item.replyContent ? '已回复' : '待回复'
}

function scoreFilter(value: string) {
  return value === '' ? undefined : Number(value)
}

async function load() {
  loading.value = true
  try {
    const response = await listMerchantReview({
      current: query.current,
      pageSize: query.pageSize,
      productName: filter.productName || undefined,
      score: scoreFilter(filter.score),
      replyStatus: filter.replyStatus || undefined,
    })
    if (response.data.code !== 0) {
      message.error(response.data.message || '评价加载失败')
      return
    }
    rows.value = response.data.data?.list ?? []
    total.value = Number(response.data.data?.total ?? 0)
    if (!rows.value.some((item) => item.id === selectedId.value)) {
      selectedId.value = rows.value[0]?.id
    }
    syncDraft()
  } finally {
    loading.value = false
  }
}

function syncDraft() {
  draft.value = current.value?.replyContent || ''
}

function select(record: API.ReviewVO) {
  selectedId.value = record.id
  syncDraft()
}

function search() {
  query.current = 1
  load()
}

function reset() {
  filter.productName = ''
  filter.score = ''
  filter.replyStatus = ''
  query.current = 1
  load()
}

function changePage(page: number) {
  query.current = page
  load()
}

async function publish() {
  const record = current.value
  if (!record?.id) {
    return
  }
  if (!draft.value.trim()) {
    message.warning('请填写回复内容')
    return
  }
  saving.value = true
  try {
    const response = await replyReview({ reviewId: record.id, content: draft.value.trim() })
    if (response.data.code !== 0) {
      message.error(response.data.message || '回复失败')
      return
    }
    message.success(replied.value ? '回复已更新' : '回复已发布')
    await load()
  } finally {
    saving.value = false
  }
}

function exportRows() {
  if (rows.value.length === 0) {
    message.warning('没有可导出的评价')
    return
  }
  downloadCsv(
    '买家评价',
    ['时间', '商品', '评分', '评价', '回复', '回复时间'],
    rows.value.map((row) => [
      minuteText(row.createTime),
      row.productName,
      row.score,
      row.content,
      row.replyContent,
      minuteText(row.replyTime),
    ]),
  )
}

onMounted(load)
</script>

<template>
  <div id="merchant-review-page">
    <MerchantGate>
      <MerchantPageHead title="评价回复" :finding="finding" />

      <div class="desk-page">
        <form class="desk-card desk-filters" @submit.prevent="search">
          <label class="desk-field">
            <span>商品</span>
            <input v-model.trim="filter.productName" placeholder="商品名关键字" />
          </label>
          <label class="desk-field">
            <span>评分</span>
            <select v-model="filter.score">
              <option value="">全部</option>
              <option v-for="item in SCORES" :key="item" :value="item">{{ item }} 分</option>
            </select>
          </label>
          <label class="desk-field">
            <span>回复</span>
            <select v-model="filter.replyStatus">
              <option value="">全部</option>
              <option value="pending">待回复</option>
              <option value="replied">已回复</option>
            </select>
          </label>
          <div class="desk-filter-actions">
            <button type="submit" class="desk-btn primary">查询</button>
            <button type="button" class="desk-btn" @click="reset">重置</button>
          </div>
        </form>

        <div class="desk-split">
          <section class="desk-card">
            <div class="desk-card-h">
              <h2>买家评价</h2>
              <button type="button" class="desk-btn" @click="exportRows">导出</button>
            </div>
            <div class="desk-table-scroll">
              <table class="desk-table">
                <thead>
                  <tr>
                    <th class="num">时间</th>
                    <th>商品</th>
                    <th class="num">评分</th>
                    <th>评价</th>
                    <th>回复</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="rows.length === 0">
                    <td class="desk-empty" colspan="5">{{ loading ? '加载中…' : '没有符合条件的评价。' }}</td>
                  </tr>
                  <tr
                    v-for="row in rows"
                    :key="row.id"
                    class="pick"
                    :class="{ selected: row.id === selectedId }"
                    @click="select(row)"
                  >
                    <td class="desk-when">{{ minuteText(row.createTime) }}</td>
                    <td>{{ row.productName || '—' }}</td>
                    <td class="num desk-score">{{ row.score ?? '—' }} 分</td>
                    <td>{{ row.content || '—' }}</td>
                    <td><MerchantPill :text="statusText(row)" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <MerchantPager :total="total" :current="query.current || 1" :page-size="query.pageSize || 8" @change="changePage" />
          </section>

          <section class="desk-card">
            <template v-if="current">
              <div class="desk-card-h">
                <h2>商家回复</h2>
                <MerchantPill :text="statusText(current)" />
              </div>
              <div class="desk-kv"><span>商品</span><b>{{ current.productName || '—' }}</b></div>
              <div class="desk-kv"><span>评分</span><b class="desk-score">{{ current.score ?? '—' }} 分</b></div>
              <div class="desk-kv"><span>时间</span><b>{{ minuteText(current.createTime) }}</b></div>
              <p class="review-content">{{ current.content || '买家没有填写文字。' }}</p>
              <div v-if="photos.length" class="desk-vouchers">
                <figure v-for="(url, index) in photos" :key="url" class="desk-voucher">
                  <img :src="fileUrl(url)" :alt="`买家实拍 ${index + 1}`" />
                  <figcaption>买家实拍 {{ index + 1 }}</figcaption>
                </figure>
              </div>
              <p v-if="current.replyTime" class="desk-hint">上次回复于 {{ minuteText(current.replyTime) }}</p>
              <label class="desk-field reply-field">
                <span>回复内容</span>
                <textarea v-model="draft" maxlength="500" placeholder="1 到 500 字，写清批次和吃法更有说服力" />
              </label>
              <div class="desk-actions">
                <button type="button" class="desk-btn primary" :disabled="saving" @click="publish">
                  {{ saving ? '提交中…' : replied ? '更新回复' : '发布回复' }}
                </button>
              </div>
            </template>
            <div v-else class="desk-empty">选择一条评价再回复。</div>
          </section>
        </div>
      </div>
    </MerchantGate>
  </div>
</template>

<style scoped>
.review-content {
  margin: 12px 0 0;
  font-size: 14px;
  line-height: 1.6;
}

.reply-field {
  margin-top: 12px;
  min-width: 0;
}
</style>
