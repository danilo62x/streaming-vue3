<template>
  <div v-if="title" class="bg-gray-950 pb-16 text-white">
    <!-- backdrop hero -->
    <div class="relative min-h-[60vh] w-full">
      <img :src="title.backdrop" :alt="title.name" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-gray-950/30" />
      <div class="relative mx-auto flex min-h-[60vh] max-w-7xl flex-col justify-end px-4 pb-10 pt-28 sm:px-6 lg:px-8">
        <div class="flex flex-col gap-6 md:flex-row md:items-end">
          <img
            :src="title.poster"
            :alt="title.name"
            class="hidden w-40 shrink-0 rounded-xl shadow-theme-xl ring-1 ring-white/10 md:block"
          />
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <IconBase :name="title.type === 'series' ? 'tv' : 'film'" :size="12" />
              {{ title.type === 'series' ? t('common.series') : t('common.movie') }}
            </span>
            <h1 class="mt-3 text-3xl font-extrabold sm:text-5xl">{{ title.name }}</h1>
            <p class="mt-2 text-base italic text-white/70">{{ title.tagline }}</p>
            <div class="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/80">
              <span class="flex items-center gap-1 font-semibold text-warning-400">
                <IconBase name="star" :size="15" class="fill-current" /> {{ formatRating(title.rating) }}
              </span>
              <span>{{ title.year }}</span>
              <span class="rounded border border-white/30 px-1.5 text-xs">{{ title.maturity }}</span>
              <span>{{ meta }}</span>
            </div>

            <div class="mt-6 flex flex-wrap gap-3">
              <RouterLink
                :to="`/assistir/${title.slug}`"
                class="flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-base font-semibold text-gray-900 transition hover:bg-white/90"
              >
                <IconBase name="play" :size="20" />
                {{ progress && progress.progress > 0 ? t('titleDetail.resume') : t('titleDetail.watch') }}
              </RouterLink>
              <button
                type="button"
                class="flex h-12 items-center gap-2 rounded-lg bg-white/15 px-6 text-base font-semibold backdrop-blur transition hover:bg-white/25"
                @click="toggle"
              >
                <IconBase :name="isInList ? 'check' : 'plus'" :size="20" />
                {{ isInList ? t('titleDetail.inList') : t('titleDetail.addToList') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- body -->
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <section class="mt-8">
        <h2 class="text-lg font-bold">{{ t('titleDetail.synopsis') }}</h2>
        <p class="mt-2 max-w-3xl text-sm leading-relaxed text-white/75">{{ title.synopsis }}</p>
      </section>

      <section class="mt-8 [&_*]:!text-white/80 [&_[role=tab][aria-selected=true]]:!text-white">
        <Tabs v-model="tab" :tabs="tabDefs">
          <template #default="{ active }">
            <!-- Episodes / seasons -->
            <div v-if="tabDefs[active]?.key === 'seasons'" class="space-y-4">
              <div v-if="(title.seasons?.length ?? 0) > 1" class="flex flex-wrap gap-2">
                <button
                  v-for="(s, i) in title.seasons"
                  :key="s.id"
                  type="button"
                  class="rounded-lg px-3 py-1.5 text-sm font-medium transition"
                  :class="
                    i === seasonIdx
                      ? 'bg-brand-500 text-white'
                      : 'border border-white/15 text-white/70 hover:text-white'
                  "
                  @click="seasonIdx = i"
                >
                  {{ t('titleDetail.season', { number: s.number }) }}
                </button>
              </div>
              <div class="space-y-2">
                <EpisodeRow
                  v-for="ep in season?.episodes"
                  :key="ep.id"
                  :episode="ep"
                  :title-slug="title.slug"
                  :active="progress?.episodeId === ep.id"
                />
              </div>
            </div>

            <!-- Details -->
            <dl v-else-if="tabDefs[active]?.key === 'details'" class="grid gap-4 sm:grid-cols-2">
              <div>
                <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('titleDetail.director') }}</dt>
                <dd class="mt-1 text-sm text-white/90">{{ title.director }}</dd>
              </div>
              <div>
                <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('titleDetail.cast') }}</dt>
                <dd class="mt-1 text-sm text-white/90">{{ title.cast.join(', ') || '—' }}</dd>
              </div>
              <div>
                <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('titleDetail.genresLabel') }}</dt>
                <dd class="mt-1 text-sm text-white/90">{{ genreLabel }}</dd>
              </div>
              <div>
                <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('common.year') }}</dt>
                <dd class="mt-1 text-sm text-white/90">{{ title.year }}</dd>
              </div>
            </dl>

            <!-- Related -->
            <div
              v-else-if="tabDefs[active]?.key === 'related'"
              class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            >
              <TitleCard v-for="r in related" :key="r.id" :title="r" />
            </div>
          </template>
        </Tabs>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCatalogStore } from '@/stores/catalog'
import { useWatchStore } from '@/stores/watch'
import { useUiStore } from '@/stores/ui'
import { relatedTitles } from '@/data/query'
import { totalEpisodes, getGenre } from '@/data/mock'
import { formatDuration, formatRating } from '@/lib/format'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import EpisodeRow from '@/components/title/EpisodeRow.vue'
import TitleCard from '@/components/title/TitleCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
const watchStore = useWatchStore()
const ui = useUiStore()

const slug = computed(() => route.params.slug as string)
const title = computed(() => catalog.titles.find((x) => x.slug === slug.value))

const isInList = computed(() => (title.value ? watchStore.isInWatchlist(title.value.slug) : false))
const progress = computed(() => (title.value ? watchStore.getProgress(title.value.slug) : undefined))

const seasonIdx = ref(0)
const tab = ref(0)

usePageTitle(() => title.value?.name)

watchEffect(() => {
  if (title.value && title.value.status !== 'published') router.replace('/browse')
})

const related = computed(() => (title.value ? relatedTitles(title.value.slug) : []))

const meta = computed(() => {
  const tt = title.value
  if (!tt) return ''
  return tt.type === 'movie' && tt.runtime
    ? formatDuration(tt.runtime)
    : t('common.season', { count: tt.seasons?.length ?? 0 }, tt.seasons?.length ?? 0)
})

const season = computed(() => title.value?.seasons?.[seasonIdx.value])

const genreLabel = computed(() =>
  (title.value?.genres ?? []).map((g) => t(`genres.${getGenre(g)?.key ?? g}`)).join(', ')
)

interface TabDef extends TabItem {
  key: 'seasons' | 'details' | 'related'
}

const tabDefs = computed<TabDef[]>(() => {
  const defs: TabDef[] = []
  if (title.value?.type === 'series' && title.value.seasons?.length) {
    defs.push({ key: 'seasons', label: t('titleDetail.seasonsTab'), icon: 'tv' })
  }
  defs.push({ key: 'details', label: t('titleDetail.detailsTab'), icon: 'info' })
  if (related.value.length) {
    defs.push({ key: 'related', label: t('titleDetail.relatedTab'), icon: 'film' })
  }
  return defs
})

function toggle() {
  if (!title.value) return
  const added = watchStore.toggleWatchlist(title.value.slug)
  ui.notifySuccess(t(added ? 'titleDetail.addedToList' : 'titleDetail.removedFromList'))
}
</script>
