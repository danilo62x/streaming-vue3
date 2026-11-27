<template>
  <section v-if="titles.length > 0" class="group/row relative">
    <div class="mb-3 flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <h2 class="text-lg font-bold text-white sm:text-xl">{{ title }}</h2>
      <RouterLink
        v-if="href"
        :to="href"
        class="flex items-center gap-1 text-sm font-medium text-white/60 transition hover:text-white"
      >
        {{ t('common.viewAll') }} <IconBase name="chevron-right" :size="14" />
      </RouterLink>
    </div>

    <div class="relative">
      <button
        type="button"
        class="absolute left-0 top-0 z-10 hidden h-full w-12 items-center justify-center bg-gradient-to-r from-gray-950 to-transparent text-white opacity-0 transition-opacity hover:opacity-100 group-hover/row:opacity-100 lg:flex"
        aria-label="Scroll left"
        @click="scrollBy(-1)"
      >
        <IconBase name="chevron-left" :size="28" />
      </button>

      <div ref="scroller" class="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:px-6 lg:px-8">
        <div v-for="tt in titles" :key="tt.id" class="w-32 shrink-0 sm:w-36 md:w-40 lg:w-44">
          <TitleCard :title="tt" :show-progress="showProgress" />
        </div>
      </div>

      <button
        type="button"
        class="absolute right-0 top-0 z-10 hidden h-full w-12 items-center justify-center bg-gradient-to-l from-gray-950 to-transparent text-white opacity-0 transition-opacity hover:opacity-100 group-hover/row:opacity-100 lg:flex"
        aria-label="Scroll right"
        @click="scrollBy(1)"
      >
        <IconBase name="chevron-right" :size="28" />
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Title } from '@/data/types'
import TitleCard from './TitleCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{
  title: string
  titles: Title[]
  href?: string
  showProgress?: boolean
}>()

const { t } = useI18n()
const scroller = ref<HTMLDivElement | null>(null)

function scrollBy(dir: number) {
  const el = scroller.value
  if (!el) return
  el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: 'smooth' })
}
</script>
