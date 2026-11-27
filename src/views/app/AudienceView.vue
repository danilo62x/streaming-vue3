<template>
  <div class="space-y-6">
    <header>
      <h1 class="text-2xl font-bold text-heading">{{ t('audience.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('audience.subtitle') }}</p>
    </header>

    <div class="surface-card rounded-2xl border p-5">
      <h3 class="text-base font-semibold text-heading">{{ t('audience.retentionTitle') }}</h3>
      <p class="mb-2 text-sm text-muted">{{ t('audience.retentionSubtitle') }}</p>
      <ApexChart type="line" :series="retentionData" :options="retentionOptions" :height="320" />
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ t('audience.hoursTitle') }}</h3>
        <p class="mb-2 text-sm text-muted">{{ t('audience.hoursSubtitle') }}</p>
        <ApexChart type="bar" :series="hoursData" :options="hoursOptions" :height="320" />
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('audience.devicesTitle') }}</h3>
        <p class="mb-2 text-sm text-muted">{{ t('audience.devicesSubtitle') }}</p>
        <ApexChart type="donut" :series="devicesData" :options="devicesOptions" :height="320" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { retentionSeries, deviceShare, viewsSeries } from '@/data/mock'
import ApexChart from '@/components/ui/ApexChart.vue'

const { t } = useI18n()
usePageTitle(() => t('audience.title'))

const retentionOptions = computed<ApexOptions>(() => ({
  chart: { type: 'line' },
  xaxis: { categories: retentionSeries.map((_, i) => t('audience.minute', { n: i * 10 })) },
  yaxis: { max: 100, labels: { formatter: (v: number) => `${Math.round(v)}%` } },
  stroke: { curve: 'smooth', width: 3 },
  markers: { size: 4 },
}))
const retentionData = computed(() => [{ name: t('audience.retentionTitle'), data: retentionSeries }])

const hoursOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar' },
  xaxis: { categories: viewsSeries.map((v) => v.label) },
  plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
}))
const hoursData = computed(() => [{ name: t('dashboard.hours'), data: viewsSeries.map((v) => v.hours) }])

const devicesOptions = computed<ApexOptions>(() => ({
  labels: deviceShare.map((d) => t(`audience.devices.${d.device}`)),
  legend: { position: 'bottom' },
  plotOptions: { pie: { donut: { size: '62%' } } },
  dataLabels: { enabled: true, formatter: (val: number) => `${Math.round(Number(val))}%` },
}))
const devicesData = deviceShare.map((d) => d.value)
</script>
