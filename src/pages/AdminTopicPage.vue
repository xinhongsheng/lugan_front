<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { addTopic, deleteTopic, listTopicByPage, updateTopic } from '@/api/topicController'

const rows = ref<API.Topic[]>([])
const loading = ref(false)
const total = ref(0)
const current = ref(1)
const editOpen = ref(false)
const saving = ref(false)

const query = reactive({
  keyword: '',
  publishStatus: '' as '' | number,
})

const form = reactive({
  id: '',
  title: '',
  coverUrl: '',
  summary: '',
  articleIds: '',
  batchIds: '',
  sort: 0,
  publishStatus: 0,
})

function shortTime(value?: string) {
  if (!value) {
    return ''
  }
  return value.slice(0, 16)
}

async function load() {
  loading.value = true
  try {
    const response = await listTopicByPage({
      current: current.value,
      pageSize: 20,
      keyword: query.keyword || undefined,
      publishStatus: query.publishStatus !== '' ? query.publishStatus : undefined,
    })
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
  query.publishStatus = ''
  search()
}

function onTableChange(page: { current?: number }) {
  current.value = page.current || 1
  load()
}

function openCreate() {
  Object.assign(form, {
    id: '',
    title: '',
    coverUrl: '',
    summary: '',
    articleIds: '',
    batchIds: '',
    sort: 0,
    publishStatus: 0,
  })
  editOpen.value = true
}

function openEdit(row: API.Topic) {
  Object.assign(form, {
    id: row.id || '',
    title: row.title || '',
    coverUrl: row.coverUrl || '',
    summary: row.summary || '',
    articleIds: row.articleIds || '',
    batchIds: row.batchIds || '',
    sort: Number(row.sort || 0),
    publishStatus: Number(row.publishStatus || 0),
  })
  editOpen.value = true
}

async function submit() {
  if (!form.title.trim()) {
    message.warning('请填写专题标题')
    return
  }
  saving.value = true
  try {
    const body: API.Topic = {
      id: form.id || undefined,
      title: form.title.trim(),
      coverUrl: form.coverUrl || undefined,
      summary: form.summary || undefined,
      articleIds: form.articleIds || undefined,
      batchIds: form.batchIds || undefined,
      sort: form.sort,
      publishStatus: form.publishStatus,
    }
    const response = form.id ? await updateTopic(body) : await addTopic(body)
    if (response.data.code !== 0) {
      message.error(response.data.message || '保存失败')
      return
    }
    message.success('专题已保存')
    editOpen.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeRow(row: API.Topic) {
  if (!row.id) {
    return
  }
  const response = await deleteTopic({ id: row.id })
  if (response.data.code !== 0) {
    message.error(response.data.message || '删除失败')
    return
  }
  message.success('已删除')
  await load()
}

onMounted(load)
</script>

<template>
  <page-container title="采摘季专题">
    <a-card :bordered="false" class="block">
      <a-form layout="inline" :model="query" @finish="search">
        <a-form-item label="关键字">
          <a-input v-model:value="query.keyword" allow-clear placeholder="专题标题" />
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
        <a-button type="primary" @click="openCreate">新建专题</a-button>
      </div>
      <a-table
        :columns="[
          { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
          { title: '摘要', dataIndex: 'summary', key: 'summary', ellipsis: true },
          { title: '排序', dataIndex: 'sort', key: 'sort', width: 70 },
          { title: '发布', dataIndex: 'publishStatus', key: 'publishStatus', width: 90 },
          { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
          { title: '操作', key: 'action', width: 140, align: 'right' },
        ]"
        :data-source="rows"
        :loading="loading"
        row-key="id"
        size="middle"
        table-layout="fixed"
        :pagination="{ current, pageSize: 20, total, showTotal: (count: number) => `共 ${count} 条` }"
        @change="onTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'publishStatus'">
            <a-tag :color="record.publishStatus === 1 ? 'green' : 'default'">
              {{ record.publishStatus === 1 ? '已发布' : '草稿' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'createTime'">
            {{ shortTime(record.createTime) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space :size="0">
              <a-button type="link" size="small" @click="openEdit(record)">编辑</a-button>
              <a-popconfirm title="确认删除该专题？" @confirm="removeRow(record)">
                <a-button type="link" danger size="small">删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal v-model:open="editOpen" :title="form.id ? '编辑专题' : '新建专题'" :confirm-loading="saving" @ok="submit">
      <a-form layout="vertical">
        <a-form-item label="专题标题">
          <a-input v-model:value="form.title" :maxlength="128" placeholder="如 2026 采摘季开摘专题" />
        </a-form-item>
        <a-form-item label="封面图地址">
          <a-input v-model:value="form.coverUrl" placeholder="选填，图片 URL" />
        </a-form-item>
        <a-form-item label="摘要">
          <a-textarea v-model:value="form.summary" :rows="2" :maxlength="255" placeholder="选填" />
        </a-form-item>
        <a-form-item label="关联文章 id（逗号分隔）">
          <a-input v-model:value="form.articleIds" placeholder="如 1,2,3" />
        </a-form-item>
        <a-form-item label="关联在售批次 id（逗号分隔）">
          <a-input v-model:value="form.batchIds" placeholder="如 11,12" />
        </a-form-item>
        <a-form-item label="排序">
          <a-input-number v-model:value="form.sort" :min="0" />
        </a-form-item>
        <a-form-item label="发布状态">
          <a-radio-group v-model:value="form.publishStatus">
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
</style>
