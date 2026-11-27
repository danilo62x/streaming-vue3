<template>
  <div class="space-y-6">
    <header>
      <h1 class="text-2xl font-bold text-heading">{{ t('dashboard.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('dashboard.subtitle') }}</p>
    </header>

    <!-- KPIs -->
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="k in kpis" :key="k.title" class="surface-card rounded-2xl border p-5">
        <div class="flex items-start justify-between">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl" :class="accentClass(k.accent)">
            <IconBase :name="k.icon" :size="22" />
          </span>
          <span
            class="inline-flex items-center gap-0.5 text-xs font-semibold"
            :class="k.delta >= 0 ? 'text-success-600' : 'text-error-600'"
          >
            <IconBase :name="k.delta >= 0 ? 'arrow-up' : 'arrow-down'" :size="12" />
            {{ Math.abs(k.delta) }}%
          </span>
        </div>
        <p class="mt-4 text-2xl font-bold text-heading">{{ k.value }}</p>
        <p class="mt-1 text-sm text-muted">{{ k.title }}</p>
      </div>
    </div>

    <!-- charts -->
    <div class="grid gap-4 lg:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.viewsTitle') }}</h3>
        <p class="mb-2 text-sm text-muted">{{ t('dashboard.viewsSubtitle') }}</p>
        <ApexChart type="area" :series="viewsSeriesData" :options="viewsOptions" :height="320" />
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.genreTitle') }}</h3>
        <p class="mb-2 text-sm text-muted">{{ t('dashboard.genreSubtitle') }}</p>
        <ApexChart type="donut" :series="donutSeries" :options="donutOptions" :height="320" />
      </div>
    </div>

    <!-- top titles + recent subscribers -->
    <div class="grid gap-4 lg:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.topTitles') }}</h3>
        <ul class="space-y-3">
          <template v-for="(tt, i) in top" :key="tt.slug">
            <li v-if="getTitle(tt.slug)" class="flex items-center gap-3">
              <span class="w-5 text-sm font-bold text-muted">{{ i + 1 }}</span>
              <img :src="getTitle(tt.slug)!.poster" :alt="getTitle(tt.slug)!.name" class="h-12 w-9 rounded object-cover" />
              <div class="min-w-0 flex-1">
                <RouterLink
                  :to="`/titulo/${getTitle(tt.slug)!.slug}`"
                  class="truncate text-sm font-medium text-heading hover:text-brand-600"
                >
                  {{ getTitle(tt.slug)!.name }}
                </RouterLink>
                <p class="text-xs text-muted">{{ t('dashboard.viewsLabel', { count: formatNumber(tt.views, lang) }) }}</p>
              </div>
              <Badge color="gray">{{ getTitle(tt.slug)!.type === 'series' ? t('common.series') : t('common.movie') }}</Badge>
            </li>
          </template>
        </ul>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.recentSubscribers') }}</h3>
        <ul class="space-y-3">
          <li v-for="s in recent" :key="s.id" class="flex items-center gap-3">
            <Avatar :src="s.avatar" :name="s.name" size="sm" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ s.name }}</p>
              <p class="truncate text-xs text-muted">{{ s.email }}</p>
            </div>
            <Badge :color="s.status === 'active' ? 'success' : s.status === 'paused' ? 'warning' : 'error'" dot>
              {{ t(`plans.names.${getPlan(s.planSlug)?.key ?? 'basic'}`) }}
            </Badge>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { getMetrics, getViewsSeries, getGenreShare, getTopTitles } from '@/data/query'
import { getTitle, getGenre, getPlan, subscribers } from '@/data/mock'
import { formatCompact, formatCurrency, formatNumber } from '@/lib/format'
import ApexChart from '@/components/ui/ApexChart.vue'
import Badge from '@/components/ui/Badge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('dashboard.title'))
const lang = computed(() => locale.value)

const metrics = getMetrics()
const views = getViewsSeries()
const share = getGenreShare()
const top = getTopTitles()

const recent = computed(() =>
  [...subscribers].sort((a, b) => +new Date(b.since) - +new Date(a.since)).slice(0, 6)
)

const viewsOptions = computed<ApexOptions>(() => ({
  chart: { type: 'area', stacked: false },
  xaxis: { categories: views.map((v) => v.label) },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
  legend: { show: true, position: 'top', horizontalAlign: 'right' },
}))
const viewsSeriesData = computed(() => [
  { name: t('dashboard.views'), data: views.map((v) => v.views) },
  { name: t('dashboard.hours'), data: views.map((v) => v.hours) },
])

const donutOptions = computed<ApexOptions>(() => ({
  labels: share.map((s) => t(`genres.${getGenre(s.genre)?.key ?? s.genre}`)),
  legend: { position: 'bottom' },
  dataLabels: { enabled: false },
  plotOptions: { pie: { donut: { size: '68%' } } },
}))
const donutSeries = share.map((s) => s.views)

type Accent = 'brand' | 'success' | 'warning'
const kpis = computed(() => [
  { title: t('dashboard.kpiSubscribers'), value: formatCompact(metrics.subscribers, lang.value), icon: 'users', accent: 'brand' as Accent, delta: metrics.subscribersDelta },
  { title: t('dashboard.kpiChurn'), value: `${metrics.churn}%`, icon: 'trending-down', accent: 'warning' as Accent, delta: metrics.churnDelta },
  { title: t('dashboard.kpiHours'), value: formatCompact(metrics.hoursWatched, lang.value), icon: 'clock', accent: 'success' as Accent, delta: metrics.hoursWatchedDelta },
  { title: t('dashboard.kpiMrr'), value: formatCurrency(metrics.mrr, lang.value), icon: 'dollar', accent: 'brand' as Accent, delta: metrics.mrrDelta },
])

function accentClass(accent: Accent): string {
  return accent === 'brand'
    ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
    : accent === 'success'
      ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
      : 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500'
}
</script>
