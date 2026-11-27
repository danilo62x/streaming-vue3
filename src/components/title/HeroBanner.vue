<template>
  <section class="relative min-h-[78vh] w-full">
    <img :src="title.backdrop" :alt="title.name" class="absolute inset-0 h-full w-full object-cover" />
    <div class="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/70 to-transparent" />
    <div class="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/10 to-gray-950/40" />

    <div class="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div class="max-w-2xl">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-brand-500/90 px-3 py-1 text-xs font-semibold text-white">
          <IconBase :name="title.type === 'series' ? 'tv' : 'film'" :size="12" />
          {{ t('home.featuredBadge') }}
        </span>

        <h1 class="mt-4 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">{{ title.name }}</h1>
        <p class="mt-3 text-base italic text-white/70 sm:text-lg">{{ title.tagline }}</p>

        <div class="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/80">
          <span class="flex items-center gap-1 font-semibold text-warning-400">
            <IconBase name="star" :size="15" class="fill-current" /> {{ formatRating(title.rating) }}
          </span>
          <span>{{ title.year }}</span>
          <span class="rounded border border-white/30 px-1.5 text-xs">{{ title.maturity }}</span>
          <span>{{ meta }}</span>
          <span class="capitalize">{{ genreLabel }}</span>
        </div>

        <p class="mt-4 line-clamp-3 max-w-xl text-sm text-white/80 sm:text-base">{{ title.synopsis }}</p>

        <div class="mt-7 flex flex-wrap gap-3">
          <RouterLink
            :to="`/assistir/${title.slug}`"
            class="flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-base font-semibold text-gray-900 transition hover:bg-white/90"
          >
            <IconBase name="play" :size="20" /> {{ t('home.watchNow') }}
          </RouterLink>
          <button
            type="button"
            class="flex h-12 items-center gap-2 rounded-lg bg-white/15 px-6 text-base font-semibold text-white backdrop-blur transition hover:bg-white/25"
            @click="toggle"
          >
            <IconBase :name="isInList ? 'check' : 'plus'" :size="20" /> {{ t('titleDetail.addToList') }}
          </button>
          <RouterLink
            :to="`/titulo/${title.slug}`"
            class="flex h-12 items-center gap-2 rounded-lg border border-white/30 px-6 text-base font-semibold text-white transition hover:bg-white/10"
          >
            <IconBase name="info" :size="20" /> {{ t('home.moreInfo') }}
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Title } from '@/data/types'
import { useWatchStore } from '@/stores/watch'
import { useUiStore } from '@/stores/ui'
import { formatDuration, formatRating } from '@/lib/format'
import { totalEpisodes, getGenre } from '@/data/mock'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ title: Title }>()

const { t } = useI18n()
const watch = useWatchStore()
const ui = useUiStore()

const isInList = computed(() => watch.isInWatchlist(props.title.slug))

const meta = computed(() =>
  props.title.type === 'movie' && props.title.runtime
    ? formatDuration(props.title.runtime)
    : `${totalEpisodes(props.title)} ${t('common.episodes').toLowerCase()}`
)

const genreLabel = computed(() =>
  props.title.genres.map((g) => t(`genres.${getGenre(g)?.key ?? g}`)).join(' · ')
)

function toggle() {
  const added = watch.toggleWatchlist(props.title.slug)
  ui.notifySuccess(t(added ? 'titleDetail.addedToList' : 'titleDetail.removedFromList'))
}
</script>
