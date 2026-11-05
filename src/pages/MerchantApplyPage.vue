<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  addMerchant,
  getMyMerchant,
  updateProfile,
  uploadMerchantLicense,
} from '@/api/merchantController'
import { AUDIT_STATUS_MAP } from '@/constants/product'
import { fileUrl } from '@/utils/fileUrl'
import { minuteText } from '@/utils/merchantFormat'
import MerchantPageHead from '@/components/MerchantPageHead.vue'
import MerchantPill from '@/components/MerchantPill.vue'

const loading = ref(false)
const saving = ref(false)
const uploading = ref<'license' | 'proof' | ''>('')
const shop = ref<API.MerchantVO>()
const form = reactive<API.Merchant>({
  farmerName: '',
  phone: '',
  shopName: '',
  originAreaCode: 'DAPU',
  address: '',
  licenseNo: '',
  licenseUrl: '',
  originProofUrl: '',
  originProof: '',
})

const AREAS = [
  { label: '达埔', value: 'DAPU' },
  { label: '蓬壶', value: 'PENGHU' },
  { label: '岵山', value: 'HUSHAN' },
]

const statusText = computed(() =>
  shop.value?.auditStatus
    ? AUDIT_STATUS_MAP[shop.value.auditStatus as keyof typeof AUDIT_STATUS_MAP]
    : ''
)
const pending = computed(() => shop.value?.auditStatus === 'pending')
const editable = computed(() => !pending.value)
const approved = computed(() => shop.value?.auditStatus === 'passed')
const submitText = computed(() => {
  if (!shop.value?.auditStatus) {
    return '提交审核'
  }
  if (shop.value.auditStatus === 'rejected') {
    return '重新提交审核'
  }
  return approved.value ? '保存变更' : '提交审核'
})
const finding = computed(() => {
  if (!shop.value?.auditStatus) {
    return '还没有提交入驻，补齐资料后才能上架商品。'
  }
  if (shop.value.auditStatus === 'passed') {
    return `${areaName(
      shop.value.originAreaCode
    )}授权已通过。改电话、姓名或地址直接生效；改执照、产地证明或授权产区会回到待审核。`
  }
  if (shop.value.auditStatus === 'rejected') {
    return `审核驳回：${shop.value.auditNote || '请按驳回说明补正后重新提交'}。`
  }
  return '资料已提交，平台正在审核，审核期间不能修改。'
})

function areaName(code?: string) {
  return AREAS.find((item) => item.value === code)?.label || '—'
}

function fill(source?: API.MerchantVO) {
  shop.value = source
  if (!source) {
    return
  }
  form.farmerName = source.farmerName || ''
  form.phone = source.phone || ''
  form.shopName = source.shopName || ''
  form.originAreaCode = source.originAreaCode || 'DAPU'
  form.address = source.address || ''
  form.licenseNo = source.licenseNo || ''
  form.licenseUrl = source.licenseUrl || ''
  form.originProofUrl = source.originProofUrl || ''
  form.originProof = source.originProof || ''
}

async function load() {
  loading.value = true
  try {
    const response = await getMyMerchant()
    if (response.data.code !== 0) {
      message.error(response.data.message || '入驻资料加载失败')
      return
    }
    fill(response.data.data)
  } finally {
    loading.value = false
  }
}

async function onPick(kind: 'license' | 'proof', event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) {
    return
  }
  uploading.value = kind
  try {
    const uploadForm = new FormData()
    uploadForm.append('file', file)
    const response = await uploadMerchantLicense(
      {},
      { data: uploadForm, headers: { 'Content-Type': 'multipart/form-data' } }
    )
    if (response.data.code !== 0 || !response.data.data) {
      message.error(response.data.message || '图片上传失败')
      return
    }
    if (kind === 'license') {
      form.licenseUrl = response.data.data
    } else {
      form.originProofUrl = response.data.data
    }
    message.success('已上传')
  } finally {
    uploading.value = ''
    ;(event.target as HTMLInputElement).value = ''
  }
}

async function submit() {
  if (!editable.value) {
    message.warning('待审中不能修改资料')
    return
  }
  saving.value = true
  try {
    const response = shop.value?.auditStatus ? await updateProfile(form) : await addMerchant(form)
    if (response.data.code !== 0) {
      message.error(response.data.message || '提交失败')
      return
    }
    message.success(approved.value ? '资料已保存，资质类改动需等平台复审' : '已提交审核')
    await load()
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div id="merchant-apply-page">
    <MerchantPageHead title="入驻资料" :finding="finding" />
    <div class="desk-page">
      <div class="desk-apply-grid">
        <section class="desk-card">
          <div class="desk-card-h">
            <h2>主体资料</h2>
            <MerchantPill :text="statusText || '未提交'" />
          </div>
          <form class="desk-form-grid" @submit.prevent="submit">
            <label class="desk-field">
              <span>农户姓名</span>
              <input v-model.trim="form.farmerName" :disabled="!editable" maxlength="32" />
            </label>
            <label class="desk-field">
              <span>联系电话</span>
              <input v-model.trim="form.phone" :disabled="!editable" maxlength="20" />
            </label>
            <label class="desk-field">
              <span>店铺名称</span>
              <input v-model.trim="form.shopName" :disabled="!editable" maxlength="64" />
            </label>
            <label class="desk-field">
              <span>授权产区<em v-if="approved" class="reaudit">改后复审</em></span>
              <select v-model="form.originAreaCode" :disabled="!editable">
                <option v-for="item in AREAS" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </label>
            <label class="desk-field desk-span-2">
              <span>产地地址</span>
              <input v-model.trim="form.address" :disabled="!editable" maxlength="200" />
            </label>
            <label class="desk-field">
              <span>统一社会信用代码<em v-if="approved" class="reaudit">改后复审</em></span>
              <input v-model.trim="form.licenseNo" :disabled="!editable" maxlength="64" />
            </label>
            <label class="desk-field">
              <span>产地证明说明<em v-if="approved" class="reaudit">改后复审</em></span>
              <input v-model.trim="form.originProof" :disabled="!editable" maxlength="200" />
            </label>
            <div class="desk-span-2 doc-uploads">
              <label class="desk-field">
                <span>营业执照照片<em v-if="approved" class="reaudit">改后复审</em></span>
                <input
                  type="file"
                  accept="image/*"
                  :disabled="!editable || uploading !== ''"
                  @change="onPick('license', $event)"
                />
                <img
                  v-if="form.licenseUrl"
                  class="doc-thumb"
                  :src="fileUrl(form.licenseUrl)"
                  alt="营业执照"
                />
              </label>
              <label class="desk-field">
                <span>产地证明照片<em v-if="approved" class="reaudit">改后复审</em></span>
                <input
                  type="file"
                  accept="image/*"
                  :disabled="!editable || uploading !== ''"
                  @change="onPick('proof', $event)"
                />
                <img
                  v-if="form.originProofUrl"
                  class="doc-thumb"
                  :src="fileUrl(form.originProofUrl)"
                  alt="产地证明"
                />
              </label>
            </div>
            <div class="desk-span-2 desk-actions">
              <button type="submit" class="desk-btn primary" :disabled="!editable || saving">
                {{ saving ? '提交中…' : submitText }}
              </button>
            </div>
          </form>
        </section>

        <section class="desk-card">
          <h2>资质与产地</h2>
          <div class="desk-kv">
            <span>授权产区</span><b>{{ areaName(shop?.originAreaCode) }}</b>
          </div>
          <div class="desk-kv"><span>在册园地</span><b>岩峰 3 号园、1 号园、5 号园</b></div>
          <div class="desk-kv">
            <span>最近审核</span><b>{{ shop?.auditNote || '—' }}</b>
          </div>
          <div class="desk-kv">
            <span>提交时间</span><b>{{ minuteText(shop?.createTime) }}</b>
          </div>
          <div class="desk-doc">
            <b>营业执照</b>
            <span v-if="!shop?.licenseUrl">尚未上传</span>
            <a v-else :href="fileUrl(shop.licenseUrl)" target="_blank" rel="noreferrer">查看照片</a>
          </div>
          <div class="desk-doc">
            <b>产地证明</b>
            <span>{{ shop?.originProof || '岩峰村委会盖章的产地证明。' }}</span>
            <p v-if="shop?.originProofUrl" class="desk-hint">
              <a :href="fileUrl(shop.originProofUrl)" target="_blank" rel="noreferrer"
                >查看证明照片</a
              >
            </p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.doc-uploads {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 16px;
}

.reaudit {
  margin-left: 6px;
  padding: 0 4px;
  border-radius: 2px;
  background: #fff7e8;
  color: #8a4b08;
  font-size: 11px;
  font-style: normal;
  font-weight: 500;
}

.doc-thumb {
  display: block;
  width: 100%;
  height: 96px;
  margin-top: 8px;
  border: 1px solid var(--desk-line);
  border-radius: 2px;
  object-fit: cover;
}

@media (max-width: 720px) {
  .doc-uploads {
    grid-template-columns: 1fr;
  }
}
</style>
