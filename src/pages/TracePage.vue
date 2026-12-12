<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { goBack } from '@/utils/goBack'

const router = useRouter()
const traceCode = ref('')
const SAMPLE_TRACE = 'YC20261101000001'

function askTrace() {
  const code = traceCode.value.trim().toUpperCase()
  if (!/^YC\d{14}$/.test(code)) {
    message.warning('请输入 16 位溯源码')
    return
  }
  router.push('/t/' + code)
}

function useSample() {
  traceCode.value = SAMPLE_TRACE
  askTrace()
}
</script>

<template>
  <main id="trace-page">
    <header class="head">
      <button type="button" class="back" @click="goBack(router, '/')">返回上一层</button>
      <h1>一果一码验真</h1>
      <p>输入礼盒或果贴上的 16 位溯源码，查看采摘、质检、入库和出库记录。</p>
    </header>
    <section class="sheet">
      <p class="sample">
        示例：
        <button type="button" @click="useSample">{{ SAMPLE_TRACE }}</button>
      </p>
      <form @submit.prevent="askTrace">
        <input v-model="traceCode" maxlength="32" placeholder="请输入 16 位溯源码" />
        <button type="submit">查询</button>
      </form>
      <ol>
        <li>采摘</li>
        <li>质检</li>
        <li>入库</li>
        <li>出库</li>
      </ol>
    </section>
  </main>
</template>

<style scoped>
#trace-page {
  color: var(--ink);
  font-family: var(--font);
}

.head {
  max-width: 40rem;
  margin-bottom: 28px;
}

.back {
  margin: 0 0 12px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: var(--step-small);
  cursor: pointer;
}

h1 {
  margin: 0;
  font-size: clamp(1.75rem, 1.4rem + 1.2vw, 2.25rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.head p,
.sample {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: var(--step-body);
  line-height: 1.55;
}

.sheet {
  max-width: 640px;
  padding: 24px;
  border-radius: var(--radius);
  background: var(--paper);
}

.sample button {
  padding: 0;
  border: 0;
  background: transparent;
  color: #e8870a;
  font: inherit;
  text-decoration: underline dotted;
  cursor: pointer;
}

form {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

input {
  flex: 1;
  min-width: 0;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--field-2);
  border-radius: var(--radius);
  background: #fff;
  color: var(--ink);
  font: inherit;
}

form button {
  flex: 0 0 auto;
  height: 40px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--radius);
  background: #f39800;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

ol {
  display: flex;
  gap: 8px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}

li {
  flex: 1;
  padding: 12px 0;
  border-radius: var(--radius);
  background: #fff;
  color: #e8870a;
  text-align: center;
}
</style>
