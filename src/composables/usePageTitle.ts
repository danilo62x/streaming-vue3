import { watchEffect, onUnmounted, type MaybeRefOrGetter, toValue } from 'vue'

const BASE = 'Streaming — Filmes & Séries'

/** Sets the document title to "<title> · <base>" while the page is mounted. */
export function usePageTitle(title?: MaybeRefOrGetter<string | undefined>) {
  watchEffect(() => {
    const value = toValue(title)
    document.title = value ? `${value} · ${BASE}` : BASE
  })
  onUnmounted(() => {
    document.title = BASE
  })
}
