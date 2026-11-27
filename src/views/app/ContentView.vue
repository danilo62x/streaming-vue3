<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-heading">{{ t('content.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('content.subtitle') }}</p>
      </div>
      <button
        type="button"
        class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white transition hover:bg-brand-600"
        @click="openCreate"
      >
        <IconBase name="plus" :size="18" /> {{ t('content.newTitle') }}
      </button>
    </header>

    <DataTable :columns="columns" :data="catalog.titles" :page-size="10" />

    <ModalBase
      v-model="modalOpen"
      :title="editing ? t('content.editTitle') : t('content.createTitle')"
      size="lg"
    >
      <form class="space-y-4" @submit="onSubmit">
        <FormField :label="t('content.form.name')" name="name" />
        <div class="grid gap-4 sm:grid-cols-2">
          <FormField :label="t('content.form.type')" name="type" as="select">
            <option value="movie">{{ t('common.movie') }}</option>
            <option value="series">{{ t('common.series') }}</option>
          </FormField>
          <FormField :label="t('content.form.genres')" name="genres" placeholder="acao, drama" />
        </div>
        <div class="grid gap-4 sm:grid-cols-3">
          <FormField :label="t('content.form.year')" name="year" type="number" />
          <FormField :label="t('content.form.maturity')" name="maturity" as="select">
            <option v-for="m in MATURITIES" :key="m" :value="m">{{ m }}</option>
          </FormField>
          <FormField :label="t('content.form.rating')" name="rating" type="number" step="0.1" />
        </div>
        <FormField v-if="values.type === 'movie'" :label="t('content.form.runtime')" name="runtime" type="number" />
        <FormField :label="t('content.form.tagline')" name="tagline" />
        <FormField :label="t('content.form.synopsis')" name="synopsis" as="textarea" :rows="3" />
        <FormField :label="t('content.form.status')" name="status" as="select">
          <option value="draft">{{ t('common.draft') }}</option>
          <option value="published">{{ t('common.published') }}</option>
        </FormField>

        <div class="flex justify-end gap-2 border-t border-themed pt-4">
          <button
            type="button"
            class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="modalOpen = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600">
            {{ editing ? t('common.save') : t('common.create') }}
          </button>
        </div>
      </form>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCatalogStore, type NewTitleInput } from '@/stores/catalog'
import { useUiStore } from '@/stores/ui'
import { getGenre } from '@/data/mock'
import type { Title, TitleType, Maturity } from '@/data/types'
import { formatRating } from '@/lib/format'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Badge from '@/components/ui/Badge.vue'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const MATURITIES: Maturity[] = ['L', '10', '12', '14', '16', '18']

const { t } = useI18n()
usePageTitle(() => t('content.title'))

const catalog = useCatalogStore()
const ui = useUiStore()

const modalOpen = ref(false)
const editing = ref<Title | null>(null)

interface FormValues {
  name: string
  type: TitleType
  genres: string
  year: number
  maturity: Maturity
  rating: number
  runtime: number
  synopsis: string
  tagline: string
  status: Title['status']
}

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('auth.required')),
      type: yup.string().required(),
      year: yup.number().min(1900).max(2100).required(),
      rating: yup.number().min(0).max(10).required(),
      synopsis: yup.string().required(t('auth.required')),
    })
  )
)

const { handleSubmit, resetForm, values } = useForm<FormValues>({
  validationSchema: schema,
  initialValues: {
    name: '',
    type: 'movie',
    genres: '',
    year: new Date().getFullYear(),
    maturity: '14',
    rating: 7.5,
    runtime: 100,
    synopsis: '',
    tagline: '',
    status: 'draft',
  },
})

function applyValues(title: Title | null) {
  resetForm({
    values: {
      name: title?.name ?? '',
      type: (title?.type ?? 'movie') as TitleType,
      genres: title?.genres.join(', ') ?? '',
      year: title?.year ?? new Date().getFullYear(),
      maturity: (title?.maturity ?? '14') as Maturity,
      rating: title?.rating ?? 7.5,
      runtime: title?.runtime ?? 100,
      synopsis: title?.synopsis ?? '',
      tagline: title?.tagline ?? '',
      status: title?.status ?? 'draft',
    },
  })
}

function openCreate() {
  editing.value = null
  applyValues(null)
  modalOpen.value = true
}
function openEdit(title: Title) {
  editing.value = title
  applyValues(title)
  modalOpen.value = true
}

const onSubmit = handleSubmit((vals) => {
  const input: NewTitleInput = {
    name: vals.name,
    type: vals.type,
    genres: vals.genres.split(',').map((g) => g.trim()).filter(Boolean),
    year: Number(vals.year),
    maturity: vals.maturity,
    rating: Number(vals.rating),
    runtime: Number(vals.runtime),
    synopsis: vals.synopsis,
    tagline: vals.tagline,
    status: vals.status,
  }
  if (editing.value) {
    catalog.updateTitle(editing.value.slug, {
      ...input,
      runtime: input.type === 'movie' ? input.runtime : undefined,
    })
    ui.notifySuccess(t('content.updated'))
  } else {
    catalog.addTitle(input)
    ui.notifySuccess(t('content.created'))
  }
  modalOpen.value = false
})

watch(modalOpen, (open) => {
  if (!open) editing.value = null
})

const columns = computed<ColumnDef<Title, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('content.colName'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h('img', { src: row.original.poster, alt: '', class: 'h-12 w-9 rounded object-cover' }),
        h('div', {}, [
          h('p', { class: 'font-medium text-heading' }, row.original.name),
          h('p', { class: 'text-xs text-muted' }, row.original.director),
        ]),
      ]),
  },
  {
    accessorKey: 'type',
    header: t('content.colType'),
    cell: ({ getValue }) =>
      h(
        Badge,
        { color: 'gray', icon: getValue() === 'series' ? 'tv' : 'film' },
        { default: () => (getValue() === 'series' ? t('common.series') : t('common.movie')) }
      ),
  },
  {
    id: 'genre',
    header: t('content.colGenre'),
    accessorFn: (r) => r.genres[0],
    cell: ({ row }) =>
      h(
        'span',
        { class: 'text-sm text-body' },
        row.original.genres.map((g) => t(`genres.${getGenre(g)?.key ?? g}`)).slice(0, 2).join(', ')
      ),
  },
  { accessorKey: 'year', header: t('content.colYear') },
  {
    accessorKey: 'rating',
    header: t('content.colRating'),
    cell: ({ getValue }) =>
      h('span', { class: 'inline-flex items-center gap-1 font-medium text-warning-600' }, [
        h(IconBase, { name: 'star', size: 13, class: 'fill-current' }),
        ` ${formatRating(getValue() as number)}`,
      ]),
  },
  {
    accessorKey: 'status',
    header: t('content.colStatus'),
    cell: ({ row }) =>
      h(
        Badge,
        { color: row.original.status === 'published' ? 'success' : 'gray', dot: true },
        { default: () => (row.original.status === 'published' ? t('common.published') : t('common.draft')) }
      ),
  },
  {
    id: 'actions',
    header: t('content.colActions'),
    enableSorting: false,
    cell: ({ row }) => {
      const tt = row.original
      const published = tt.status === 'published'
      return h('div', { class: 'flex items-center gap-1' }, [
        h(
          'button',
          {
            type: 'button',
            class: 'rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-success-600 dark:hover:bg-gray-800',
            title: published ? t('content.unpublish') : t('content.publish'),
            onClick: () => {
              catalog.publish(tt.slug, !published)
              ui.notifySuccess(t(published ? 'content.unpublishedToast' : 'content.publishedToast'))
            },
          },
          [h(IconBase, { name: published ? 'eye-off' : 'eye', size: 16 })]
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800',
            title: t('common.edit'),
            onClick: () => openEdit(tt),
          },
          [h(IconBase, { name: 'edit', size: 16 })]
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-error-600 dark:hover:bg-gray-800',
            title: t('common.delete'),
            onClick: () => {
              if (confirm(t('content.confirmDelete'))) {
                catalog.removeTitle(tt.slug)
                ui.notifySuccess(t('content.removed'))
              }
            },
          },
          [h(IconBase, { name: 'trash', size: 16 })]
        ),
      ])
    },
  },
])
</script>
