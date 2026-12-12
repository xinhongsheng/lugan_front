<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import type { TableColumnType } from 'ant-design-vue'
import { addArticle, auditArticle, listArticleByPage } from '@/api/articleController'
import {
  ARTICLE_TYPE_COLOR_MAP,
  ARTICLE_TYPE_KNOWLEDGE,
  ARTICLE_TYPE_MAP,
  ARTICLE_TYPE_OPTIONS,
  PUBLISH_STATUS_COLOR_MAP,
  PUBLISH_STATUS_MAP,
  PUBLISH_STATUS_OFF,
  PUBLISH_STATUS_ON,
  PUBLISH_STATUS_OPTIONS,
} from '@/constants/article'
import { AREA_ENUM, AREA_OPTIONS } from '@/constants/area'
import {
  AUDIT_STATUS_DRAFT,
  AUDIT_STATUS_OPTIONS,
  AUDIT_STATUS_PASSED,
  AUDIT_STATUS_REJECTED,
} from '@/constants/product'
import { auditColor, auditText } from '@/utils/audit'
import { minuteText } from '@/utils/merchantFormat'

const rows = ref<API.Article[]>([])
const loading = ref(false)
const total = ref(0)
const page = reactive({ current: 1, pageSize: 20 })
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
  auditStatus: AUDIT_STATUS_PASSED as string,
  auditOpinion: '',
})

const createForm = reactive({
  title: '',
  areaCode: AREA_ENUM[0] as string,
  content: '',
  publishStatus: PUBLISH_STATUS_ON as number,
})

const articleAuditOptions = AUDIT_STATUS_OPTIONS.filter((item) => item.value !== AUDIT_STATUS_DRAFT)

const auditResultOptions = AUDIT_STATUS_OPTIONS.filter(
  (item) => item.value === AUDIT_STATUS_PASSED || item.value === AUDIT_STATUS_REJECTED,
)

const columns = computed<TableColumnType[]>(() => [
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '类型', dataIndex: 'articleType', key: 'articleType', width: 110 },
  { title: '审核', dataIndex: 'auditStatus', key: 'auditStatus', width: 100 },
  { title: '发布', dataIndex: 'publishStatus', key: 'publishStatus', width: 90 },
  { title: '审核说明', dataIndex: 'auditOpinion', key: 'auditOpinion', ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '操作', key: 'action', width: 120, align: 'right' },
])

function typeLabel(value?: string) {
  return value ? ARTICLE_TYPE_MAP[value as keyof typeof ARTICLE_TYPE_MAP] || value : '—'
}

function typeColor(value?: string) {
  return value ? ARTICLE_TYPE_COLOR_MAP[value as keyof typeof ARTICLE_TYPE_COLOR_MAP] || 'default' : 'default'
}

function searchBody() {
  return {
    current: page.current,
    pageSize: page.pageSize,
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
  page.current = 1
  load()
}

function resetQuery() {
  query.keyword = ''
  query.articleType = ''
  query.auditStatus = ''
  query.publishStatus = ''
  search()
}

function onTableChange(pagination: { current?: number }) {
  page.current = pagination.current || 1
  load()
}

function openAudit(row: API.Article) {
  mode.value = 'audit'
  Object.assign(auditForm, {
    id: row.id || '',
    title: row.title || '',
    content: row.content || '',
    auditStatus: row.auditStatus === AUDIT_STATUS_REJECTED ? AUDIT_STATUS_REJECTED : AUDIT_STATUS_PASSED,
    auditOpinion: row.auditOpinion || '',
  })
  editOpen.value = true
}

function openCreate() {
  mode.value = 'create'
  Object.assign(createForm, {
    title: '',
    areaCode: AREA_ENUM[0],
    content: '',
    publishStatus: PUBLISH_STATUS_ON,
  })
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
    message.success(auditForm.auditStatus === AUDIT_STATUS_PASSED ? '已通过并发布' : '已驳回')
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
      articleType: ARTICLE_TYPE_KNOWLEDGE,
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
            <a-select-option v-for="item in articleAuditOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="发布">
          <a-select v-model:value="query.publishStatus" allow-clear placeholder="全部" style="width: 110px">
            <a-select-option v-for="item in PUBLISH_STATUS_OPTIONS" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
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
        :pagination="{ current: page.current, pageSize: page.pageSize, total, showTotal: (count: number) => `共 ${count} 条` }"
        @change="onTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'articleType'">
            <a-tag :color="typeColor(record.articleType)">{{ typeLabel(record.articleType) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'auditStatus'">
            <a-tag :color="auditColor(record.auditStatus)">{{ auditText(record.auditStatus) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'publishStatus'">
            <a-tag :color="PUBLISH_STATUS_COLOR_MAP[record.publishStatus as 0 | 1]">
              {{ PUBLISH_STATUS_MAP[record.publishStatus as 0 | 1] }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'createTime'">
            {{ minuteText(record.createTime) }}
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
            <a-select-option v-for="item in auditResultOptions" :key="item.value" :value="item.value">
              {{ item.value === AUDIT_STATUS_PASSED ? '通过并发布' : '驳回' }}
            </a-select-option>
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
            <a-select-option v-for="item in AREA_OPTIONS" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="正文">
          <a-textarea v-model:value="createForm.content" :rows="6" :maxlength="5000" placeholder="地理标志背景、产区分布、品种特性、采摘与保鲜常识…" />
        </a-form-item>
        <a-form-item label="发布状态">
          <a-radio-group v-model:value="createForm.publishStatus">
            <a-radio :value="PUBLISH_STATUS_ON">发布</a-radio>
            <a-radio :value="PUBLISH_STATUS_OFF">草稿</a-radio>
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
