<template>
  <div class="space-y-6">
    <header>
      <h1 class="text-2xl font-bold text-heading">{{ t('subscribers.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('subscribers.subtitle') }}</p>
    </header>

    <div class="flex flex-wrap items-center gap-3">
      <div class="relative">
        <select
          v-model="planFilter"
          class="focus-ring h-10 appearance-none rounded-lg border border-themed bg-transparent pl-3 pr-9 text-sm text-body"
          :aria-label="t('subscribers.filterPlan')"
        >
          <option value="">{{ t('subscribers.filterPlan') }}: {{ t('common.all') }}</option>
          <option v-for="p in plans" :key="p.slug" :value="p.slug">
            {{ t('subscribers.filterPlan') }}: {{ t(`plans.names.${p.key}`) }}
          </option>
        </select>
        <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="chevron-down" :size="16" />
        </span>
      </div>

      <div class="relative">
        <select
          v-model="statusFilter"
          class="focus-ring h-10 appearance-none rounded-lg border border-themed bg-transparent pl-3 pr-9 text-sm text-body"
          :aria-label="t('subscribers.filterStatus')"
        >
          <option value="">{{ t('subscribers.filterStatus') }}: {{ t('common.all') }}</option>
          <option v-for="s in STATUSES" :key="s" :value="s">
            {{ t('subscribers.filterStatus') }}: {{ t(`common.${s}`) }}
          </option>
        </select>
        <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="chevron-down" :size="16" />
        </span>
      </div>

      <span class="ml-auto text-sm text-muted">{{ t('subscribers.total', { count: data.length }) }}</span>
    </div>

    <DataTable :columns="columns" :data="data" :page-size="10" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { subscribers as allSubscribers, plans, getPlan } from '@/data/mock'
import type { Subscriber } from '@/data/types'
import { formatDate, formatNumber } from '@/lib/format'
import DataTable from '@/components/ui/DataTable.vue'
import Badge from '@/components/ui/Badge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'

const STATUSES: Subscriber['status'][] = ['active', 'paused', 'cancelled']

const { t, locale } = useI18n()
usePageTitle(() => t('subscribers.title'))
const lang = computed(() => locale.value)

const planFilter = ref('')
const statusFilter = ref('')

const data = computed(() =>
  allSubscribers.filter(
    (s) => (!planFilter.value || s.planSlug === planFilter.value) && (!statusFilter.value || s.status === statusFilter.value)
  )
)

const columns = computed<ColumnDef<Subscriber, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('subscribers.colName'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(Avatar, { src: row.original.avatar, name: row.original.name, size: 'sm' }),
        h('div', {}, [
          h('p', { class: 'font-medium text-heading' }, row.original.name),
          h('p', { class: 'text-xs text-muted' }, row.original.email),
        ]),
      ]),
  },
  {
    accessorKey: 'planSlug',
    header: t('subscribers.colPlan'),
    cell: ({ getValue }) =>
      h(Badge, { color: 'brand' }, { default: () => t(`plans.names.${getPlan(getValue() as string)?.key ?? 'basic'}`) }),
  },
  {
    accessorKey: 'status',
    header: t('subscribers.colStatus'),
    cell: ({ getValue }) => {
      const s = getValue() as Subscriber['status']
      return h(
        Badge,
        { color: s === 'active' ? 'success' : s === 'paused' ? 'warning' : 'error', dot: true },
        { default: () => t(`common.${s}`) }
      )
    },
  },
  {
    accessorKey: 'since',
    header: t('subscribers.colSince'),
    cell: ({ getValue }) => h('span', { class: 'text-sm text-body' }, formatDate(getValue() as string, lang.value)),
  },
  {
    accessorKey: 'hoursWatched',
    header: t('subscribers.colHours'),
    cell: ({ getValue }) => h('span', { class: 'text-sm text-body' }, `${formatNumber(getValue() as number, lang.value)}h`),
  },
])
</script>
