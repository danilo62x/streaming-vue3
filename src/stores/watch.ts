import { defineStore } from 'pinia'
import { ref } from 'vue'
import { progressSeeds } from '@/data/mock'

export interface ProgressEntry {
  /** 0..100 */
  progress: number
  /** for series, the episode currently in progress */
  episodeId?: string
  /** ISO timestamp of the last view, used to order "continue watching" */
  watchedAt: string
}

const seededProgress: Record<string, ProgressEntry> = Object.fromEntries(
  progressSeeds.map((p) => [p.titleSlug, { progress: p.progress, episodeId: p.episodeId, watchedAt: p.watchedAt }])
)

export const useWatchStore = defineStore(
  'watch',
  () => {
    /** title slugs the user added to "Minha lista" */
    const watchlist = ref<string[]>(['engrenagem', 'maestro', 'estrelas-cadentes'])
    /** titleSlug -> progress entry */
    const progress = ref<Record<string, ProgressEntry>>(seededProgress)

    function isInWatchlist(slug: string): boolean {
      return watchlist.value.includes(slug)
    }
    function addToWatchlist(slug: string) {
      if (isInWatchlist(slug)) return
      watchlist.value = [slug, ...watchlist.value]
    }
    function removeFromWatchlist(slug: string) {
      watchlist.value = watchlist.value.filter((s) => s !== slug)
    }
    function toggleWatchlist(slug: string): boolean {
      const has = isInWatchlist(slug)
      if (has) removeFromWatchlist(slug)
      else addToWatchlist(slug)
      return !has
    }

    function getProgress(slug: string): ProgressEntry | undefined {
      return progress.value[slug]
    }
    function setProgress(slug: string, value: number, episodeId?: string) {
      progress.value = {
        ...progress.value,
        [slug]: { progress: Math.min(100, Math.max(0, value)), episodeId, watchedAt: new Date().toISOString() },
      }
    }
    function clearProgress(slug: string) {
      const next = { ...progress.value }
      delete next[slug]
      progress.value = next
    }
    /** slugs with in-progress playback, newest first */
    function continueWatching(): string[] {
      return Object.entries(progress.value)
        .filter(([, p]) => p.progress > 0 && p.progress < 98)
        .sort((a, b) => +new Date(b[1].watchedAt) - +new Date(a[1].watchedAt))
        .map(([slug]) => slug)
    }

    return {
      watchlist,
      progress,
      isInWatchlist,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      getProgress,
      setProgress,
      clearProgress,
      continueWatching,
    }
  },
  {
    persist: {
      key: 'st-watch',
      pick: ['watchlist', 'progress'],
    },
  }
)
