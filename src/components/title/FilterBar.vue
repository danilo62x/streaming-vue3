<template>
  <div class="space-y-4">
    <!-- genres -->
    <div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      <GenrePill :label="t('common.all')" :active="genre === ''" @click="emit('genre', '')" />
      <GenrePill
        v-for="g in genres"
        :key="g.slug"
        :label="t(`genres.${g.key}`)"
        :icon="g.icon"
        :active="genre === g.slug"
        @click="emit('genre', g.slug)"
      />
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <!-- type segmented control -->
      <div class="inline-flex rounded-lg border border-themed p-0.5">
        <button
          v-for="ty in TYPES"
          :key="ty || 'all'"
          type="button"
          class="rounded-md px-3 py-1.5 text-sm font-medium transition"
          :class="type === ty ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'"
          @click="emit('type', ty)"
        >
          {{ ty === '' ? t('common.all') : ty === 'movie' ? t('common.movies') : t('common.seriesPlural') }}
        </button>
      </div>

      <!-- sort -->
      <div class="relative">
        <select
          :value="sort"
          class="focus-ring h-10 appearance-none rounded-lg border border-themed bg-transparent pl-3 pr-9 text-sm text-body"
          @change="emit('sort', ($event.target as HTMLSelectElement).value as SortKey)"
        >
          <option v-for="s in SORTS" :key="s" :value="s">{{ t(`browse.sort.${s}`) }}</option>
        </select>
        <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="chevron-down" :size="16" />
        </span>
      </div>

      <button
        v-if="hasActive"
        type="button"
        class="flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
        @click="emit('clear')"
      >
        <IconBase name="x" :size="14" /> {{ t('browse.clear') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { genres } from '@/data/mock'
import type { SortKey } from '@/data/types'
import GenrePill from './GenrePill.vue'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{
  genre: string
  type: string
  sort: SortKey
  hasActive: boolean
}>()

const emit = defineEmits<{
  (e: 'genre', slug: string): void
  (e: 'type', type: string): void
  (e: 'sort', sort: SortKey): void
  (e: 'clear'): void
}>()

const { t } = useI18n()

const SORTS: SortKey[] = ['relevance', 'newest', 'rating', 'name']
const TYPES = ['', 'movie', 'series']
</script>
