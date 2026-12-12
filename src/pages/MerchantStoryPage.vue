<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  addArticle,
  deleteArticle,
  getMyArticleVoById,
  listMyArticleVoByPage,
  updateArticle,
} from '@/api/articleController'
import { ARTICLE_TYPE_STORY } from '@/constants/article'
import { auditColor, auditText } from '@/utils/audit'
import { minuteText } from '@/utils/merchantFormat'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const saving = ref(false)
const detailLoading = ref(false)
const rows = ref<API.ArticleVO[]>([])
const total = ref(0)
const page = reactive({ current: 1, pageSize: 10 })
const editOpen = ref(false)
const editingId = ref('')

const form = reactive({
  title: '',
  content: '',
  batchId: '',
})

async function load() {
  loading.value = true
  try {
    const response = await listMyArticleVoByPage({ current: page.current, pageSize: page.pageSize })
    if (response.data.code !== 0) {
      message.error(response.data.message || '故事加载失败')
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

function openCreate() {
  editingId.value = ''
  form.title = ''
  form.content = ''
  form.batchId = ''
  editOpen.value = true
}

function openEdit(row: API.ArticleVO) {
  if (!row.id) {
    return
  }
  void loadDetail(row)
}

async function loadDetail(row: API.ArticleVO) {
  detailLoading.value = true
  try {
    const response = await getMyArticleVoById({ id: row.id as string })
    if (response.data.code !== 0 || !response.data.data) {
      message.error(response.data.message || '故事正文加载失败')
      return
    }
    const detail = response.data.data
    editingId.value = detail.id || row.id || ''
    form.title = detail.title || ''
    form.content = detail.content || ''
    form.batchId = detail.batchId || ''
    editOpen.value = true
  } finally {
    detailLoading.value = false
  }
}

async function submit() {
  if (!form.title.trim() || !form.content.trim()) {
    message.warning('请填写标题和正文')
    return
  }
  saving.value = true
  try {
    const body: API.Article = {
      id: editingId.value || undefined,
      title: form.title.trim(),
      content: form.content,
      articleType: ARTICLE_TYPE_STORY,
      batchId: form.batchId ? form.batchId : undefined,
    }
    const response = editingId.value ? await updateArticle(body) : await addArticle(body)
    if (response.data.code !== 0) {
      message.error(response.data.message || '提交失败')
      return
    }
    message.success('已提交审核')
    editOpen.value = false
    page.current = 1
    await load()
  } finally {
    saving.value = false
  }
}

async function removeRow(row: API.ArticleVO) {
  if (!row.id) {
    return
  }
  const response = await deleteArticle({ id: row.id })
  if (response.data.code !== 0) {
    message.error(response.data.message || '删除失败')
    return
  }
  message.success('已删除')
  await load()
}

function onPageChange(pagination: { current?: number }) {
  page.current = pagination.current || 1
  load()
}

onMounted(load)
</script>

<template>
  <div id="merchant-story-page">
    <MerchantPageHead title="农户故事" finding="故事提交后进入待审核，通过后展示在农户主页与商品详情页。" />
    <div class="desk-page">
      <div class="desk-card">
        <div class="toolbar">
          <a-button type="primary" @click="openCreate">提交故事</a-button>
        </div>
        <a-table
          :columns="[
            { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
            { title: '审核状态', dataIndex: 'auditStatus', key: 'auditStatus', width: 110 },
            { title: '驳回原因', dataIndex: 'auditOpinion', key: 'auditOpinion', ellipsis: true },
            { title: '更新时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
            { title: '操作', key: 'action', width: 140, align: 'right' },
          ]"
          :data-source="rows"
          :loading="loading"
          row-key="id"
          size="middle"
          :pagination="{ current: page.current, pageSize: page.pageSize, total, showTotal: (count: number) => `共 ${count} 条` }"
          @change="onPageChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'auditStatus'">
              <a-tag :color="auditColor(record.auditStatus)">{{ auditText(record.auditStatus) }}</a-tag>
            </template>
            <template v-else-if="column.key === 'createTime'">
              {{ minuteText(record.createTime) }}
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space :size="0">
                <a-button type="link" size="small" :disabled="detailLoading" @click="openEdit(record)">编辑</a-button>
                <a-popconfirm title="确认删除该故事？" @confirm="removeRow(record)">
                  <a-button type="link" danger size="small">删除</a-button>
                </a-popconfirm>
              </a-space>
            </template>
          </template>
        </a-table>
      </div>
    </div>

    <a-modal v-model:open="editOpen" :title="editingId ? '编辑故事' : '提交故事'" :confirm-loading="saving" @ok="submit">
      <a-form layout="vertical">
        <a-form-item label="标题">
          <a-input v-model:value="form.title" :maxlength="128" placeholder="如我家果园的三十年" />
        </a-form-item>
        <a-form-item label="正文">
          <a-textarea v-model:value="form.content" :rows="6" :maxlength="5000" placeholder="口述故事、种植日常…" />
        </a-form-item>
        <a-form-item label="关联采摘批次 id（可选）">
          <a-input v-model:value="form.batchId" placeholder="选填，填入溯源批次 id" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}
</style>
