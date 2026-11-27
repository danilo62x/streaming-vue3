<template>
  <div
    class="surface-card relative flex flex-col rounded-2xl border p-6"
    :class="plan.highlight ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : ''"
  >
    <span
      v-if="plan.highlight"
      class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white"
    >
      {{ t('plans.popular') }}
    </span>

    <h3 class="text-lg font-bold text-heading">{{ t(`plans.names.${plan.key}`) }}</h3>
    <p class="mt-1 text-sm text-muted">{{ t(`plans.descriptions.${plan.key}`) }}</p>

    <div class="mt-5 flex items-end gap-1">
      <span class="text-3xl font-extrabold text-heading">{{ formatCurrency(plan.price, lang) }}</span>
      <span class="mb-1 text-sm text-muted">{{ t('plans.perMonth') }}</span>
    </div>

    <ul class="mt-6 flex-1 space-y-3">
      <li
        v-for="(f, i) in features"
        :key="i"
        class="flex items-center gap-2.5 text-sm"
        :class="f.muted ? 'text-muted' : 'text-body'"
      >
        <span
          class="flex h-5 w-5 items-center justify-center rounded-full"
          :class="
            f.muted
              ? 'bg-gray-100 text-gray-400 dark:bg-gray-800'
              : 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
          "
        >
          <IconBase :name="f.icon" :size="12" :stroke-width="2.4" />
        </span>
        {{ f.label }}
      </li>
    </ul>

    <button
      type="button"
      class="mt-7 h-11 rounded-lg text-sm font-semibold transition"
      :class="
        plan.highlight
          ? 'bg-brand-500 text-white hover:bg-brand-600'
          : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
      "
      @click="emit('choose', plan)"
    >
      {{ t('plans.choose') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Plan } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ plan: Plan }>()
const emit = defineEmits<{ (e: 'choose', plan: Plan): void }>()

const { t, locale } = useI18n()
const lang = computed(() => locale.value)

const features = computed(() => [
  { icon: 'monitor', label: t('plans.screens', { count: props.plan.screens }, props.plan.screens) },
  { icon: 'tv', label: t('plans.quality', { quality: props.plan.quality }) },
  {
    icon: props.plan.downloads ? 'download' : 'x',
    label: props.plan.downloads ? t('plans.downloads') : t('plans.noDownloads'),
    muted: !props.plan.downloads,
  },
  { icon: 'film', label: t('plans.featureCatalog') },
])
</script>
