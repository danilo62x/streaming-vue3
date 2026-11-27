<template>
  <div class="bg-gray-950 pb-16">
    <HeroBanner :title="featured" />

    <div class="relative z-10 -mt-12 space-y-10">
      <ContentRow
        v-if="continueTitles.length > 0"
        :title="t('home.continueWatching')"
        :titles="continueTitles"
        show-progress
      />
      <ContentRow :title="t('home.trending')" :titles="trending" href="/browse" />
      <ContentRow :title="t('home.newReleases')" :titles="releases" href="/browse?sort=newest" />
      <ContentRow :title="t('home.topRated')" :titles="rated" href="/browse?sort=rating" />
      <ContentRow
        v-for="row in rows"
        :key="row.slug"
        :title="t(`genres.${row.key}`)"
        :titles="row.titles"
        :href="`/browse?genre=${row.slug}`"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWatchStore } from '@/stores/watch'
import { useCatalogStore } from '@/stores/catalog'
import { featuredTitle, trendingTitles, newReleases, topRated, byGenreRows } from '@/data/query'
import HeroBanner from '@/components/title/HeroBanner.vue'
import ContentRow from '@/components/title/ContentRow.vue'

const { t } = useI18n()
usePageTitle()

const catalog = useCatalogStore()
const watch = useWatchStore()

// depend on catalog so admin publish/unpublish reflects here
const featured = computed(() => {
  void catalog.titles
  return featuredTitle()
})
const trending = computed(() => {
  void catalog.titles
  return trendingTitles()
})
const releases = computed(() => {
  void catalog.titles
  return newReleases()
})
const rated = computed(() => {
  void catalog.titles
  return topRated()
})
const rows = computed(() => {
  void catalog.titles
  return byGenreRows()
})

const continueTitles = computed(() =>
  watch
    .continueWatching()
    .map((slug) => catalog.getTitle(slug))
    .filter((tt): tt is NonNullable<typeof tt> => Boolean(tt && tt.status === 'published'))
)
</script>
