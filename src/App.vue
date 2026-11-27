<template>
  <BlankLayout v-if="layout === 'blank'">
    <RouterView />
  </BlankLayout>
  <AppLayout v-else-if="layout === 'app'" />
  <ConsumerLayout v-else />
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import ConsumerLayout from '@/components/layout/ConsumerLayout.vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import BlankLayout from '@/components/layout/BlankLayout.vue'

const route = useRoute()
const { init } = useTheme()

const layout = computed(() => (route.meta.layout as string) ?? 'consumer')

onMounted(() => {
  init()
})
</script>
