<template>
  <div class="min-h-screen bg-gray-950 pb-16 pt-24 text-white">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <header class="mb-6">
        <h1 class="text-2xl font-bold sm:text-3xl">{{ t('myList.title') }}</h1>
        <p class="mt-1 text-sm text-white/60">{{ t('myList.subtitle') }}</p>
      </header>

      <div v-if="titles.length === 0" class="rounded-2xl border border-white/10 bg-white/[0.02]">
        <EmptyState icon="plus" :title="t('myList.emptyTitle')" :description="t('myList.emptyDesc')">
          <template #action>
            <RouterLink
              to="/browse"
              class="inline-flex h-11 items-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {{ t('myList.browse') }}
            </RouterLink>
          </template>
        </EmptyState>
      </div>
      <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        <TitleCard v-for="tt in titles" :key="tt.id" :title="tt" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWatchStore } from '@/stores/watch'
import { useCatalogStore } from '@/stores/catalog'
import TitleCard from '@/components/title/TitleCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const { t } = useI18n()
usePageTitle(() => t('myList.title'))

const watchStore = useWatchStore()
const catalog = useCatalogStore()

const titles = computed(() =>
  watchStore.watchlist
    .map((slug) => catalog.getTitle(slug))
    .filter((tt): tt is NonNullable<typeof tt> => Boolean(tt && tt.status === 'published'))
)
</script>
