<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import type { TableColumnType } from 'ant-design-vue'
import { addArticle, auditArticle, listArticleByPage } from '@/api/articleController'
import { ARTICLE_TYPE_MAP, ARTICLE_TYPE_OPTIONS, ARTICLE_TYPE_COLOR_MAP } from '@/constants/article'
import { AUDIT_STATUS_MAP, AUDIT_STATUS_COLOR_MAP } from '@/constants/product'

const rows = ref<API.Article[]>([])
const loading = ref(false)
const total = ref(0)
const current = ref(1)
const editOpen = ref(false)
const saving = ref(false)
const mode = ref<'audit' | 'create'>('audit')

const query = reactive({
  keyword: '',
  articleType: '',
  auditStatus: '',
  publishStatus: '' as '' | number,
})

const auditForm = reactive({
  id: '',
  title: '',
  content: '',
  auditStatus: 'passed',
  auditOpinion: '',
})

const createForm = reactive({
  title: '',
  areaCode: 'DAPU',
  content: '',
  publishStatus: 1,
})

const AREAS = [
  { label: '达埔', value: 'DAPU' },
  { label: '蓬壶', value: 'PENGHU' },
  { label: '岵山', value: 'HUSHAN' },
]

const columns = computed<TableColumnType[]>(() => [
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '类型', dataIndex: 'articleType', key: 'articleType', width: 110 },
  { title: '审核', dataIndex: 'auditStatus', key: 'auditStatus', width: 100 },
  { title: '发布', dataIndex: 'publishStatus', key: 'publishStatus', width: 90 },
  { title: '审核说明', dataIndex: 'auditOpinion', key: 'auditOpinion', ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '操作', key: 'action', width: 120, align: 'right' },
])

function text(value?: string | number | null) {
  return value === undefined || value === null ? '' : String(value)
}

function typeLabel(value?: string) {
  return value ? ARTICLE_TYPE_MAP[value as keyof typeof ARTICLE_TYPE_MAP] || value : '—'
}

function typeColor(value?: string) {
  return value ? ARTICLE_TYPE_COLOR_MAP[value as keyof typeof ARTICLE_TYPE_COLOR_MAP] || 'default' : 'default'
}

function auditLabel(value?: string) {
  return value ? AUDIT_STATUS_MAP[value as keyof typeof AUDIT_STATUS_MAP] || value : '—'
}

function auditColor(value?: string) {
  return value ? AUDIT_STATUS_COLOR_MAP[value as keyof typeof AUDIT_STATUS_MAP] || 'default' : 'default'
}

function shortTime(value?: string) {
  if (!value) {
    return ''
  }
  return value.slice(0, 16)
}

function searchBody() {
  return {
    current: current.value,
    pageSize: 20,
    keyword: query.keyword || undefined,
    articleType: query.articleType || undefined,
    auditStatus: query.auditStatus || undefined,
    publishStatus: query.publishStatus !== '' ? query.publishStatus : undefined,
  }
}

async function load() {
  loading.value = true
  try {
    const response = await listArticleByPage(searchBody())
    if (response.data.code !== 0) {
      message.error(response.data.message || '加载失败')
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

function search() {
  current.value = 1
  load()
}

function resetQuery() {
  query.keyword = ''
  query.articleType = ''
  query.auditStatus = ''
  query.publishStatus = ''
  search()
}

function onTableChange(page: { current?: number }) {
  current.value = page.current || 1
  load()
}

function openAudit(row: API.Article) {
  mode.value = 'audit'
  Object.assign(auditForm, {
    id: row.id || '',
    title: row.title || '',
    content: row.content || '',
    auditStatus: row.auditStatus === 'rejected' ? 'rejected' : 'passed',
    auditOpinion: row.auditOpinion || '',
  })
  editOpen.value = true
}

function openCreate() {
  mode.value = 'create'
  Object.assign(createForm, { title: '', areaCode: 'DAPU', content: '', publishStatus: 1 })
  editOpen.value = true
}

async function saveAudit() {
  saving.value = true
  try {
    const response = await auditArticle({
      id: auditForm.id,
      auditStatus: auditForm.auditStatus,
      auditOpinion: auditForm.auditOpinion,
    })
    if (response.data.code !== 0) {
      message.error(response.data.message || '审核失败')
      return
    }
    message.success(auditForm.auditStatus === 'passed' ? '已通过并发布' : '已驳回')
    editOpen.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function saveCreate() {
  if (!createForm.title.trim() || !createForm.content.trim()) {
    message.warning('请填写标题和正文')
    return
  }
  saving.value = true
  try {
    const response = await addArticle({
      title: createForm.title.trim(),
      content: createForm.content,
      articleType: 'knowledge',
      areaCode: createForm.areaCode,
      publishStatus: createForm.publishStatus,
    })
    if (response.data.code !== 0) {
      message.error(response.data.message || '发布失败')
      return
    }
    message.success('科普已发布')
    editOpen.value = false
    await load()
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <page-container title="产地内容审核">
    <a-card :bordered="false" class="block">
      <a-form layout="inline" :model="query" @finish="search">
        <a-form-item label="关键字">
          <a-input v-model:value="query.keyword" allow-clear placeholder="标题" />
        </a-form-item>
        <a-form-item label="类型">
          <a-select v-model:value="query.articleType" allow-clear placeholder="全部" style="width: 140px">
            <a-select-option v-for="item in ARTICLE_TYPE_OPTIONS" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="审核">
          <a-select v-model:value="query.auditStatus" allow-clear placeholder="全部" style="width: 120px">
            <a-select-option value="pending">待审核</a-select-option>
            <a-select-option value="passed">已通过</a-select-option>
            <a-select-option value="rejected">已驳回</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="发布">
          <a-select v-model:value="query.publishStatus" allow-clear placeholder="全部" style="width: 110px">
            <a-select-option :value="1">已发布</a-select-option>
            <a-select-option :value="0">草稿</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-button type="primary" html-type="submit">查询</a-button>
          <a-button class="reset" @click="resetQuery">重置</a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <div class="toolbar">
        <a-button type="primary" @click="openCreate">发布科普</a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="rows"
        :loading="loading"
        row-key="id"
        size="middle"
        table-layout="fixed"
        :pagination="{ current, pageSize: 20, total, showTotal: (count: number) => `共 ${count} 条` }"
        @change="onTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'articleType'">
            <a-tag :color="typeColor(record.articleType)">{{ typeLabel(record.articleType) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'auditStatus'">
            <a-tag :color="auditColor(record.auditStatus)">{{ auditLabel(record.auditStatus) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'publishStatus'">
            <a-tag :color="record.publishStatus === 1 ? 'green' : 'default'">
              {{ record.publishStatus === 1 ? '已发布' : '草稿' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'createTime'">
            {{ shortTime(record.createTime) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" size="small" @click="openAudit(record)">审核</a-button>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="editOpen"
      :title="mode === 'audit' ? '内容审核' : '发布科普'"
      :confirm-loading="saving"
      @ok="mode === 'audit' ? saveAudit() : saveCreate()"
    >
      <a-form v-if="mode === 'audit'" layout="vertical">
        <a-form-item label="标题">{{ auditForm.title }}</a-form-item>
        <a-form-item label="正文">
          <div class="preview">{{ auditForm.content }}</div>
        </a-form-item>
        <a-form-item label="审核结论">
          <a-select v-model:value="auditForm.auditStatus">
            <a-select-option value="passed">通过并发布</a-select-option>
            <a-select-option value="rejected">驳回</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="审核说明">
          <a-textarea v-model:value="auditForm.auditOpinion" :rows="3" placeholder="驳回时请写明原因" />
        </a-form-item>
      </a-form>
      <a-form v-else layout="vertical">
        <a-form-item label="标题">
          <a-input v-model:value="createForm.title" :maxlength="128" placeholder="科普标题" />
        </a-form-item>
        <a-form-item label="乡镇">
          <a-select v-model:value="createForm.areaCode">
            <a-select-option v-for="item in AREAS" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="正文">
          <a-textarea v-model:value="createForm.content" :rows="6" :maxlength="5000" placeholder="地理标志背景、产区分布、品种特性、采摘与保鲜常识…" />
        </a-form-item>
        <a-form-item label="发布状态">
          <a-radio-group v-model:value="createForm.publishStatus">
            <a-radio :value="1">发布</a-radio>
            <a-radio :value="0">草稿</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </page-container>
</template>

<style scoped>
.block {
  margin-bottom: 16px;
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

.reset {
  margin-left: 8px;
}

.preview {
  max-height: 240px;
  padding: 10px 12px;
  overflow: auto;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  color: #555;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
