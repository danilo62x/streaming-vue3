<template>
  <div v-if="title" class="min-h-screen bg-gray-950 pb-16 pt-20 text-white">
    <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <RouterLink
        :to="`/titulo/${title.slug}`"
        class="mb-4 inline-flex items-center gap-1.5 text-sm text-white/60 transition hover:text-white"
      >
        <IconBase name="chevron-left" :size="16" /> {{ t('player.back') }}
      </RouterLink>

      <VideoPlayerMock
        :poster="title.backdrop"
        :title="title.name"
        :subtitle="subtitle"
        :duration-seconds="durationSeconds"
        :initial-progress="progress?.progress ?? 0"
      />

      <div class="mt-5">
        <h1 class="text-xl font-bold sm:text-2xl">{{ title.name }}</h1>
        <p v-if="isSeries && episode" class="mt-1 text-sm text-white/60">
          {{ t('titleDetail.season', { number: season?.number ?? 1 }) }} · {{ episode.number }}. {{ episode.title }} ·
          {{ formatDuration(episode.duration) }}
        </p>
        <p class="mt-3 max-w-3xl text-sm text-white/75">{{ episode?.synopsis ?? title.synopsis }}</p>
      </div>

      <!-- up next -->
      <section v-if="upNextEpisodes.length > 0 || related.length > 0" class="mt-10">
        <h2 class="mb-3 text-lg font-bold">{{ t('player.upNext') }}</h2>
        <div v-if="upNextEpisodes.length > 0" class="space-y-2">
          <EpisodeRow v-for="ep in upNextEpisodes" :key="ep.id" :episode="ep" :title-slug="title.slug" />
        </div>
        <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          <TitleCard v-for="r in related" :key="r.id" :title="r" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCatalogStore } from '@/stores/catalog'
import { useWatchStore } from '@/stores/watch'
import { findEpisode, firstEpisode } from '@/data/mock'
import { relatedTitles } from '@/data/query'
import { formatDuration } from '@/lib/format'
import VideoPlayerMock from '@/components/player/VideoPlayerMock.vue'
import EpisodeRow from '@/components/title/EpisodeRow.vue'
import TitleCard from '@/components/title/TitleCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
const watchStore = useWatchStore()

const slug = computed(() => route.params.slug as string)
const title = computed(() => catalog.titles.find((x) => x.slug === slug.value))

const progress = computed(() => (title.value ? watchStore.getProgress(title.value.slug) : undefined))

const epId = computed(() => (route.query.ep as string) ?? progress.value?.episodeId)
const found = computed(() => (title.value && epId.value ? findEpisode(title.value, epId.value) : undefined))
const episode = computed(() => found.value?.episode ?? (title.value ? firstEpisode(title.value) : undefined))
const season = computed(() => found.value?.season)

usePageTitle(() => title.value?.name)

// mark as "in progress" when the player opens (continue-watching seed)
watchEffect(() => {
  if (!title.value) return
  if (title.value.status !== 'published') {
    router.replace('/browse')
    return
  }
  if (!progress.value) watchStore.setProgress(title.value.slug, 8, episode.value?.id)
})

const isSeries = computed(() => title.value?.type === 'series')

const subtitle = computed(() => {
  if (!title.value) return ''
  return isSeries.value && episode.value && season.value
    ? `${t('player.season', { season: season.value.number })} · ${t('player.episode', {
        episode: episode.value.number,
      })} · ${episode.value.title}`
    : title.value.tagline
})

const durationSeconds = computed(() => (episode.value?.duration ?? title.value?.runtime ?? 90) * 60)

const upNextEpisodes = computed(() =>
  isSeries.value && season.value
    ? season.value.episodes.filter((e) => !episode.value || e.number > episode.value.number).slice(0, 4)
    : []
)
const related = computed(() => (title.value ? relatedTitles(title.value.slug, 6) : []))
</script>
