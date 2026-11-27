<template>
  <div class="bg-gray-950 pb-16 pt-24 text-white">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <header class="mb-6">
        <h1 class="text-2xl font-bold sm:text-3xl">{{ t('browse.title') }}</h1>
        <p class="mt-1 text-sm text-white/60">{{ t('browse.subtitle') }}</p>
      </header>

      <!-- search input -->
      <div class="mb-5 max-w-md">
        <div class="relative">
          <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50">
            <IconBase name="search" :size="18" />
          </span>
          <input
            :value="query"
            :placeholder="t('common.searchPlaceholder')"
            class="h-11 w-full rounded-full border border-white/15 bg-white/5 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none focus:border-brand-400"
            @input="onQuery(($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>

      <FilterBar
        :genre="genre"
        :type="type"
        :sort="sort"
        :has-active="hasActive"
        @genre="onGenre"
        @type="onType"
        @sort="onSort"
        @clear="onClear"
      />

      <p class="mt-6 text-sm text-white/50">{{ t('browse.results', { count: results.length }) }}</p>

      <div v-if="pageItems.length === 0" class="rounded-2xl border border-white/10 bg-white/[0.02]">
        <EmptyState icon="film" :title="t('browse.emptyTitle')" :description="t('browse.emptyDesc')" />
      </div>
      <div v-else class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        <TitleCard v-for="tt in pageItems" :key="tt.id" :title="tt" />
      </div>

      <div v-if="totalPages > 1" class="mt-10">
        <Pagination :page="page" :total-pages="totalPages" @change="page = $event" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch as vueWatch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCatalogStore } from '@/stores/catalog'
import { filterTitles, sortTitles, paginate } from '@/data/query'
import type { SortKey } from '@/data/types'
import TitleCard from '@/components/title/TitleCard.vue'
import FilterBar from '@/components/title/FilterBar.vue'
import Pagination from '@/components/ui/Pagination.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const PER_PAGE = 18

const { t } = useI18n()
usePageTitle(() => t('browse.title'))
const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()

const query = ref((route.query.q as string) ?? '')
const genre = ref((route.query.genre as string) ?? '')
const type = ref((route.query.type as string) ?? '')
const sort = ref<SortKey>((route.query.sort as SortKey) || 'relevance')
const page = ref(1)

// keep state synced when arriving from the navbar search / external links
vueWatch(
  () => route.query,
  (q) => {
    query.value = (q.q as string) ?? ''
    genre.value = (q.genre as string) ?? ''
    sort.value = (q.sort as SortKey) || 'relevance'
  }
)

const results = computed(() => {
  const filtered = filterTitles(catalog.titles, {
    query: query.value,
    genre: genre.value,
    type: type.value,
    publishedOnly: true,
  })
  return sortTitles(filtered, sort.value)
})

const totalPages = computed(() => Math.ceil(results.value.length / PER_PAGE))
const pageItems = computed(() => paginate(results.value, Math.min(page.value, totalPages.value || 1), PER_PAGE))

const hasActive = computed(() => Boolean(query.value || genre.value || type.value || sort.value !== 'relevance'))

function updateParam(key: string, value: string) {
  const next = { ...route.query }
  if (value) next[key] = value
  else delete next[key]
  router.replace({ query: next })
  page.value = 1
}

function onQuery(v: string) {
  query.value = v
  updateParam('q', v)
}
function onGenre(g: string) {
  genre.value = g
  updateParam('genre', g)
}
function onType(ty: string) {
  type.value = ty
  updateParam('type', ty)
}
function onSort(s: SortKey) {
  sort.value = s
  updateParam('sort', s === 'relevance' ? '' : s)
}
function onClear() {
  query.value = ''
  genre.value = ''
  type.value = ''
  sort.value = 'relevance'
  router.replace({ query: {} })
  page.value = 1
}
</script>
