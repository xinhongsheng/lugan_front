<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { myBoard } from '@/api/harvestController'
import MerchantGate from '@/components/MerchantGate.vue'
import MerchantPageHead from '@/components/MerchantPageHead.vue'

const loading = ref(false)
const errorText = ref('')
const data = ref<API.HarvestStatVO>()

const columns = [
  { title: '批次', dataIndex: 'batchCode' },
  { title: '名称', dataIndex: 'title' },
  { title: '开摘日', dataIndex: 'openPickDate' },
  { title: '距开摘', dataIndex: 'daysToPick', width: 90 },
  { title: '总份数', dataIndex: 'totalStock', width: 90 },
  { title: '余量', dataIndex: 'remainStock', width: 90 },
]

async function load() {
  loading.value = true
  errorText.value = ''
  try {
    const response = await myBoard()
    if (response.data.code !== 0) {
      errorText.value = response.data.message || '行情加载失败'
      message.error(errorText.value)
      return
    }
    data.value = response.data.data
  } catch {
    errorText.value = '行情接口不可用'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <MerchantGate>
    <div id="merchant-harvest-page">
      <MerchantPageHead title="我的采摘余量" finding="只统计本店审核通过且进行中的预售批次，不含其他农户。" />
      <a-alert v-if="errorText" type="error" show-icon :message="errorText" />
      <a-spin :spinning="loading">
        <section class="stats">
          <article>
            <span>采摘进度</span>
            <strong>{{ data?.pickProgress ?? 0 }}%</strong>
            <em>已开摘 {{ data?.pickedBatchCount ?? 0 }} / {{ data?.batchTotal ?? 0 }} 批</em>
          </article>
          <article>
            <span>总份数</span>
            <strong>{{ data?.totalStock ?? 0 }}</strong>
          </article>
          <article>
            <span>已售</span>
            <strong>{{ data?.soldStock ?? 0 }}</strong>
          </article>
          <article>
            <span>锁定</span>
            <strong>{{ data?.lockedStock ?? 0 }}</strong>
          </article>
          <article>
            <span>余量</span>
            <strong>{{ data?.remainStock ?? 0 }}</strong>
            <em>总份数减已售再减锁定</em>
          </article>
        </section>
        <a-card :bordered="false" title="近期上市批次">
          <a-table
            size="small"
            row-key="activityId"
            :columns="columns"
            :data-source="data?.batchStocks || []"
            :pagination="false"
          >
            <template #emptyText>暂无进行中的批次</template>
          </a-table>
        </a-card>
      </a-spin>
    </div>
  </MerchantGate>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin: 16px 0;
}

article {
  padding: 16px;
  background: #fff;
  border-radius: 12px;
}

span,
em {
  color: #6d655c;
  font-size: 12px;
  font-style: normal;
}

strong {
  display: block;
  margin: 6px 0;
  font-size: 26px;
}

@media (max-width: 960px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
