<template>
  <div class="min-h-screen pb-20 pt-28" :style="{ backgroundColor: 'var(--tx-body-bg)' }">
    <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
      <header class="text-center">
        <h1 class="text-3xl font-extrabold text-heading sm:text-4xl">{{ t('plans.title') }}</h1>
        <p class="mt-2 text-base text-muted">{{ t('plans.subtitle') }}</p>
      </header>

      <div class="mt-10 grid gap-6 md:grid-cols-3">
        <PlanCard v-for="plan in plans" :key="plan.id" :plan="plan" @choose="onChoose" />
      </div>

      <!-- comparison table -->
      <section class="mt-14">
        <h2 class="mb-4 text-center text-xl font-bold text-heading">{{ t('plans.compareTitle') }}</h2>
        <div class="surface-card overflow-hidden rounded-2xl border">
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-themed">
                  <th class="px-5 py-4 text-left font-medium text-muted">{{ t('plans.feature') }}</th>
                  <th v-for="p in plans" :key="p.id" class="px-5 py-4 text-center font-semibold text-heading">
                    {{ t(`plans.names.${p.key}`) }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr class="border-b border-themed">
                  <td class="px-5 py-3.5 text-body">{{ t('plans.featureScreens') }}</td>
                  <td v-for="p in plans" :key="p.id" class="px-5 py-3.5 text-center font-medium text-heading">
                    {{ p.screens }}
                  </td>
                </tr>
                <tr class="border-b border-themed">
                  <td class="px-5 py-3.5 text-body">{{ t('plans.featureQuality') }}</td>
                  <td v-for="p in plans" :key="p.id" class="px-5 py-3.5 text-center font-medium text-heading">
                    {{ p.quality }}
                  </td>
                </tr>
                <tr class="border-b border-themed">
                  <td class="px-5 py-3.5 text-body">{{ t('plans.featureDownloads') }}</td>
                  <td v-for="p in plans" :key="p.id" class="px-5 py-3.5 text-center font-medium text-heading">
                    <IconBase v-if="p.downloads" name="check" :size="16" class="mx-auto text-success-500" />
                    <span v-else class="text-muted">—</span>
                  </td>
                </tr>
                <tr class="border-b border-themed">
                  <td class="px-5 py-3.5 text-body">{{ t('plans.featureCatalog') }}</td>
                  <td v-for="p in plans" :key="p.id" class="px-5 py-3.5 text-center font-medium text-heading">
                    <IconBase name="check" :size="16" class="mx-auto text-success-500" />
                  </td>
                </tr>
                <tr class="border-b border-themed last:border-0">
                  <td class="px-5 py-3.5 text-body">{{ t('plans.featureCancel') }}</td>
                  <td v-for="p in plans" :key="p.id" class="px-5 py-3.5 text-center font-medium text-heading">
                    <IconBase name="check" :size="16" class="mx-auto text-success-500" />
                  </td>
                </tr>
                <tr>
                  <td class="px-5 py-4 text-body">{{ t('plans.perMonth') }}</td>
                  <td v-for="p in plans" :key="p.id" class="px-5 py-4 text-center font-bold text-brand-600 dark:text-brand-400">
                    {{ formatCurrency(p.price, lang) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { plans } from '@/data/mock'
import type { Plan } from '@/data/types'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import PlanCard from '@/components/title/PlanCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('plans.title'))
const ui = useUiStore()
const lang = computed(() => locale.value)

function onChoose(p: Plan) {
  ui.notifySuccess(`${t('plans.choose')}: ${t(`plans.names.${p.key}`)} · ${formatCurrency(p.price, lang.value)}${t('plans.perMonth')}`)
}
</script>
