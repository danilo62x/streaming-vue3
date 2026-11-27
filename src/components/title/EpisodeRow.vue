<template>
  <RouterLink
    :to="`/assistir/${titleSlug}?ep=${episode.id}`"
    class="group flex gap-4 rounded-xl border p-3 transition"
    :class="active ? 'border-brand-500 bg-brand-500/10' : 'border-white/10 hover:border-white/25 hover:bg-white/5'"
  >
    <div class="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-gray-800 sm:w-40">
      <img :src="episode.still" :alt="episode.title" loading="lazy" class="h-full w-full object-cover" />
      <span class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
        <IconBase name="play-circle" :size="32" class="text-white" />
      </span>
    </div>
    <div class="min-w-0 flex-1">
      <div class="flex items-center justify-between gap-2">
        <h4 class="truncate text-sm font-semibold text-white">{{ episode.number }}. {{ episode.title }}</h4>
        <span class="shrink-0 text-xs text-white/50">{{ formatDuration(episode.duration) }}</span>
      </div>
      <p class="mt-1 line-clamp-2 text-xs text-white/60">{{ episode.synopsis }}</p>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import type { Episode } from '@/data/types'
import { formatDuration } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

withDefaults(
  defineProps<{
    episode: Episode
    titleSlug: string
    active?: boolean
  }>(),
  { active: false }
)
</script>
