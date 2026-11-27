<template>
  <button
    type="button"
    class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition"
    :class="
      active
        ? 'border-brand-500 bg-brand-500 text-white'
        : 'border-themed text-body hover:border-brand-300 hover:text-brand-600 dark:hover:text-brand-400'
    "
    @click="emit('click')"
  >
    <IconBase v-if="icon" :name="icon" :size="14" />
    {{ label }}
  </button>
</template>

<script setup lang="ts">
import IconBase from '@/components/ui/IconBase.vue'

withDefaults(
  defineProps<{
    label: string
    icon?: string
    active?: boolean
  }>(),
  { active: false }
)

const emit = defineEmits<{ (e: 'click'): void }>()
</script>
