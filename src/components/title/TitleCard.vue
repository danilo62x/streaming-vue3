<template>
  <div class="group relative w-full">
    <RouterLink :to="`/titulo/${title.slug}`" class="block">
      <div
        class="relative overflow-hidden rounded-xl bg-gray-800 shadow-theme-md ring-1 ring-white/5 transition-transform duration-300 group-hover:scale-[1.04] group-hover:ring-white/20"
      >
        <div class="aspect-[2/3] w-full">
          <img :src="title.poster" :alt="title.name" loading="lazy" class="h-full w-full object-cover" />
        </div>

        <span class="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {{ title.maturity }}
        </span>

        <div
          class="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          <h3 class="line-clamp-2 text-sm font-semibold text-white">{{ title.name }}</h3>
          <div class="mt-1 flex items-center gap-2 text-[11px] text-white/70">
            <span class="flex items-center gap-1 text-warning-400">
              <IconBase name="star" :size="11" class="fill-current" /> {{ formatRating(title.rating) }}
            </span>
            <span>·</span>
            <span>{{ title.year }}</span>
            <span>·</span>
            <span>{{
              title.type === 'series' ? `${totalEpisodes(title)} ${t('common.episodes').toLowerCase()}` : meta
            }}</span>
          </div>
        </div>
      </div>
    </RouterLink>

    <div
      class="pointer-events-none absolute right-2 top-2 flex gap-1.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
    >
      <RouterLink
        :to="`/assistir/${title.slug}`"
        class="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-900 shadow-md transition hover:scale-105"
        :aria-label="t('home.watchNow')"
      >
        <IconBase name="play" :size="14" />
      </RouterLink>
      <button
        type="button"
        class="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border shadow-md transition hover:scale-105"
        :class="isInList ? 'border-brand-500 bg-brand-500 text-white' : 'border-white/40 bg-black/60 text-white'"
        :aria-label="t('titleDetail.addToList')"
        @click="watch.toggleWatchlist(title.slug)"
      >
        <IconBase :name="isInList ? 'check' : 'plus'" :size="14" />
      </button>
    </div>

    <div v-if="showProgress && progress" class="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
      <div class="h-full rounded-full bg-brand-500" :style="{ width: `${progress.progress}%` }" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Title } from '@/data/types'
import { useWatchStore } from '@/stores/watch'
import { formatDuration, formatRating } from '@/lib/format'
import { totalEpisodes } from '@/data/mock'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    title: Title
    showProgress?: boolean
  }>(),
  { showProgress: false }
)

const { t } = useI18n()
const watch = useWatchStore()

const isInList = computed(() => watch.isInWatchlist(props.title.slug))
const progress = computed(() => watch.getProgress(props.title.slug))

const meta = computed(() =>
  props.title.type === 'movie' && props.title.runtime
    ? formatDuration(props.title.runtime)
    : t('common.season', { count: props.title.seasons?.length ?? 0 }, props.title.seasons?.length ?? 0)
)
</script>
