<script setup lang="ts">
/**
 * 商家控制台的页头。标题 + 一句话经营结论 + 右侧主操作。
 */
defineProps<{
  title: string
  finding?: string
}>()
</script>

<template>
  <div class="desk-title-row">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="finding" class="desk-finding">{{ finding }}</p>
    </div>
    <div class="desk-actions">
      <slot name="actions" />
    </div>
  </div>
</template>
