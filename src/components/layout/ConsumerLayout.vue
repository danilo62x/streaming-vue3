<template>
  <div class="flex min-h-screen flex-col bg-gray-950">
    <ConsumerNavbar />
    <main class="flex-1">
      <RouterView />
    </main>
    <ConsumerFooter />
    <ToastStack />
  </div>
</template>

<script setup lang="ts">
import ConsumerNavbar from '@/components/consumer/ConsumerNavbar.vue'
import ConsumerFooter from '@/components/consumer/ConsumerFooter.vue'
import ToastStack from '@/components/ui/ToastStack.vue'
</script>
