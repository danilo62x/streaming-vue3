<template>
  <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
    <div>
      <p class="text-sm font-medium text-heading">{{ title }}</p>
      <p class="mt-0.5 text-xs text-muted">{{ desc }}</p>
    </div>
    <SwitchToggle :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)" />
  </div>
</template>

<script setup lang="ts">
import SwitchToggle from '@/components/ui/SwitchToggle.vue'

defineProps<{
  title: string
  desc: string
  modelValue: boolean
}>()

const emit = defineEmits<{ (e: 'update:modelValue', val: boolean): void }>()
</script>
