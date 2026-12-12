<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { listOpenPresaleActivityVoByPage } from '@/api/presaleActivityController'
import { addPresaleOrder, payDeposit } from '@/api/presaleOrderController'
import { listMyAddressVoByPage } from '@/api/addressController'
import { listProductVoByPage } from '@/api/productController'
import { getLoginUser } from '@/api/userController'
import { PAY_CHANNEL_OPTIONS } from '@/constants/order'
import { fileUrl } from '@/utils/fileUrl'
import { goBack } from '@/utils/goBack'

const router = useRouter()
const activities = ref<API.PresaleActivityVO[]>([])
const products = ref<API.ProductVO[]>([])
const addresses = ref<API.AddressVO[]>([])
const loggedIn = ref(false)
const acting = ref(false)
const activityId = ref<string>()
const addressId = ref<string>()
const quantity = ref(1)
const payChannel = ref('alipay')

const current = computed(() => activities.value.find((item) => item.id === activityId.value))

function depositOpen(item: API.PresaleActivityVO) {
  if (!item.depositDeadline) {
    return false
  }
  return new Date(item.depositDeadline.replace(' ', 'T')).getTime() > Date.now()
}

function percent(item: API.PresaleActivityVO) {
  return Math.round(Number(item.depositRatio || 0) * 100)
}

function coverOf(item: API.PresaleActivityVO) {
  const name = item.productName || ''
  const hit = products.value.find((product) => {
    if (item.productId && product.id === item.productId) {
      return true
    }
    const productName = product.name || ''
    if (!productName) {
      return false
    }
    if (name.includes(productName)) {
      return true
    }
    const head = productName.split('（')[0].trim()
    return head.length >= 4 && name.includes(head)
  })
  return fileUrl(hit?.coverUrl)
}

function addressLabel(item: API.AddressVO) {
  return `${item.receiverName} ${item.receiverPhone} ${item.province || ''}${item.city || ''}${item.district || ''}${item.detailAddress || ''}`
}

function pick(id?: string) {
  activityId.value = id
  const next = activities.value.find((item) => item.id === id)
  const remain = next?.remainStock ?? 1
  if (quantity.value > remain) {
    quantity.value = Math.max(remain, 1)
  }
}

async function load() {
  const [activityRes, loginRes, productRes] = await Promise.all([
    listOpenPresaleActivityVoByPage({ current: 1, pageSize: 20 }),
    getLoginUser({ skipAuthRedirect: true }),
    listProductVoByPage({ current: 1, pageSize: 20 }),
  ])
  activities.value = activityRes.data.code === 0 ? activityRes.data.data?.list ?? [] : []
  products.value = productRes.data.code === 0 ? productRes.data.data?.list ?? [] : []
  loggedIn.value = loginRes.data.code === 0
  if (!activityId.value && activities.value[0]?.id) {
    activityId.value = activities.value[0].id
  }
  if (!loggedIn.value) {
    return
  }
  const addressRes = await listMyAddressVoByPage({ current: 1, pageSize: 20 })
  addresses.value = addressRes.data.code === 0 ? addressRes.data.data?.list ?? [] : []
  const preferred = addresses.value.find((item) => item.defaultFlag === 1) || addresses.value[0]
  addressId.value = preferred?.id
}

async function book() {
  const selected = current.value
  if (!selected) {
    message.warning('请选择预售批次')
    return
  }
  if (!depositOpen(selected)) {
    message.warning('已过定金截止时间')
    return
  }
  if (!loggedIn.value) {
    router.push({ path: '/user/login', query: { redirect: '/presale' } })
    return
  }
  if (!addressId.value) {
    message.warning('请先添加收货地址')
    router.push('/user/profile')
    return
  }
  acting.value = true
  try {
    const created = await addPresaleOrder({
      presaleActivityId: activityId.value,
      quantity: quantity.value,
      addressId: addressId.value,
    })
    if (created.data.code !== 0 || !created.data.data) {
      message.error(created.data.message || '下单失败')
      return
    }
    const paid = await payDeposit({ id: created.data.data, payChannel: payChannel.value })
    if (paid.data.code !== 0) {
      message.warning(paid.data.message || '定金未支付，可在个人中心继续支付')
      router.push('/user/profile')
      return
    }
    message.success('定金已支付，尾款请在截止前到个人中心支付')
    router.push('/user/profile')
  } finally {
    acting.value = false
  }
}

onMounted(load)
</script>

<template>
  <main id="presale-page">
    <header class="head">
      <button type="button" class="back" @click="goBack(router, '/')">返回上一层</button>
      <h1>采摘季预售</h1>
      <p>支付定金锁定本批次份数。尾款等于总额减去定金。超过定金截止不能再付定金。</p>
    </header>

    <a-empty v-if="activities.length === 0" description="当前没有进行中的预售" />

    <div v-else class="desk">
      <section class="batches" aria-label="预售批次">
        <button
          v-for="item in activities"
          :key="item.id"
          type="button"
          class="batch"
          :class="{ on: activityId === item.id, closed: !depositOpen(item) }"
          :aria-pressed="activityId === item.id"
          @click="pick(item.id)"
        >
          <img v-if="coverOf(item)" :src="coverOf(item)" :alt="item.productName || item.title || '预售商品'" />
          <span v-else class="photo-fallback" aria-hidden="true">柑</span>
          <span class="copy">
            <strong>{{ item.title }}</strong>
            <em>{{ item.productName }}</em>
            <span class="facts">
              <span><i>开摘</i>{{ item.openPickDate }}</span>
              <span><i>发货</i>{{ item.expectShipDate }}</span>
              <span><i>定金</i>{{ percent(item) }}%</span>
              <span><i>剩余</i>{{ item.remainStock ?? 0 }} 份</span>
            </span>
            <small v-if="!depositOpen(item)">定金已截止</small>
          </span>
        </button>
      </section>

      <aside class="book">
        <h2>{{ current?.title || '选择一个批次' }}</h2>
        <p class="product">{{ current?.productName }}</p>
        <dl v-if="current">
          <div><dt>开摘日</dt><dd>{{ current.openPickDate }}</dd></div>
          <div><dt>预计发货</dt><dd>{{ current.expectShipDate }}</dd></div>
          <div><dt>定金比例</dt><dd>{{ percent(current) }}%，尾款为总额减去定金</dd></div>
          <div><dt>定金截止</dt><dd>{{ current.depositDeadline }}</dd></div>
          <div><dt>尾款截止</dt><dd>{{ current.balanceDeadline }}</dd></div>
          <div><dt>剩余</dt><dd>{{ current.remainStock ?? 0 }} 份（已订 {{ current.soldStock ?? 0 }} 份）</dd></div>
        </dl>

        <a-form layout="vertical" @finish="book">
          <a-form-item label="份数">
            <a-input-number
              v-model:value="quantity"
              :min="1"
              :max="Math.max(current?.remainStock || 1, 1)"
              :disabled="!current || !depositOpen(current)"
            />
          </a-form-item>
          <a-form-item label="收货地址">
            <p v-if="!loggedIn" class="gate">
              登录后选择收货地址。
              <router-link :to="{ path: '/user/login', query: { redirect: '/presale' } }">去登录</router-link>
            </p>
            <p v-else-if="addresses.length === 0" class="gate">
              还没有收货地址。
              <router-link to="/user/profile">去添加</router-link>
            </p>
            <a-select
              v-else
              v-model:value="addressId"
              placeholder="选择地址"
              :options="addresses.map((item) => ({ value: item.id, label: addressLabel(item) }))"
            />
          </a-form-item>
          <a-form-item label="定金支付方式">
            <a-select v-model:value="payChannel" :options="PAY_CHANNEL_OPTIONS" />
          </a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            block
            :loading="acting"
            :disabled="!current || !depositOpen(current) || (current.remainStock ?? 0) < 1"
          >
            {{ loggedIn ? '支付定金' : '登录后支付定金' }}
          </a-button>
        </a-form>
      </aside>
    </div>
  </main>
</template>

<style scoped>
#presale-page {
  color: var(--ink);
  font-family: var(--font);
}

.head {
  max-width: 42rem;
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

.back:hover {
  color: var(--ink);
}

h1 {
  margin: 0;
  font-size: clamp(1.75rem, 1.4rem + 1.2vw, 2.25rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.head p {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: var(--step-body);
  line-height: 1.55;
}

.desk {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.75fr);
  gap: 28px;
  align-items: start;
}

.batches {
  display: grid;
  gap: 12px;
}

.batch {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 14px;
  padding: 12px;
  border: 1px solid var(--field-2);
  border-radius: var(--radius);
  background: var(--bg);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.batch:hover {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--field-2));
}

.batch.on {
  border-color: var(--accent);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--ink) 8%, transparent);
}

.batch img,
.photo-fallback {
  width: 96px;
  height: 96px;
  border-radius: var(--radius);
  object-fit: cover;
  background: var(--paper);
}

.photo-fallback {
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 20px;
}

.copy {
  display: grid;
  align-content: center;
  gap: 4px;
  min-width: 0;
}

.copy strong {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.3;
}

.copy em {
  color: var(--muted);
  font-style: normal;
  font-size: var(--step-small);
}

.facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px 16px;
  margin-top: 6px;
  font-variant-numeric: tabular-nums;
  font-size: var(--step-small);
}

.facts i {
  margin-right: 6px;
  color: var(--muted);
  font-style: normal;
}

.batch small {
  color: var(--accent-ink);
  font-size: var(--step-small);
}

.batch.closed {
  opacity: 0.72;
}

.book {
  position: sticky;
  top: 88px;
  padding: 20px;
  border-radius: var(--radius);
  background: var(--paper);
}

.book h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.3;
}

.product {
  margin: 6px 0 14px;
  color: var(--muted);
  font-size: var(--step-small);
}

.book dl {
  margin: 0 0 16px;
}

.book dl div {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 8px;
  padding: 7px 0;
  border-top: 1px solid var(--field-2);
  font-size: var(--step-small);
  font-variant-numeric: tabular-nums;
}

.book dt {
  color: var(--muted);
}

.book dd {
  margin: 0;
}

.gate {
  margin: 0;
  color: var(--ink);
  font-size: var(--step-small);
  line-height: 1.5;
}

.gate a {
  color: var(--ink);
  font-weight: 600;
}

@media (max-width: 860px) {
  .desk {
    grid-template-columns: 1fr;
  }

  .book {
    position: static;
  }
}
</style>
