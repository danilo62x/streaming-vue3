<template>
  <div>
    <slot />
    <ToastStack />
  </div>
</template>

<script setup lang="ts">
import ToastStack from '@/components/ui/ToastStack.vue'
</script>
