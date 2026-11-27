<template>
  <footer class="border-t border-themed px-4 py-5 md:px-6 2xl:px-10">
    <div class="flex flex-col items-center justify-between gap-2 text-sm text-muted sm:flex-row">
      <p>© {{ year }} {{ t('brand') }}. {{ t('footer.rights') }}</p>
      <div class="flex items-center gap-4">
        <a href="#" class="transition hover:text-body">{{ t('footer.terms') }}</a>
        <a href="#" class="transition hover:text-body">{{ t('footer.privacy') }}</a>
        <a href="#" class="transition hover:text-body">{{ t('footer.help') }}</a>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const year = new Date().getFullYear()
</script>
