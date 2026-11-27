<template>
  <div class="group relative aspect-video w-full overflow-hidden rounded-xl bg-black ring-1 ring-white/10">
    <img :src="poster" :alt="title" class="absolute inset-0 h-full w-full object-cover opacity-60" />
    <div class="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/40" />

    <!-- top overlay -->
    <div class="absolute left-0 right-0 top-0 flex items-start justify-between p-4 sm:p-6">
      <div>
        <p class="text-xs uppercase tracking-wider text-white/60">{{ t('player.playing') }}</p>
        <h2 class="mt-1 text-lg font-bold text-white sm:text-2xl">{{ title }}</h2>
        <p v-if="subtitle" class="text-sm text-white/70">{{ subtitle }}</p>
      </div>
    </div>

    <!-- center play / pause -->
    <button
      type="button"
      class="absolute inset-0 flex items-center justify-center"
      :aria-label="playing ? 'Pause' : 'Play'"
      @click="playing = !playing"
    >
      <span
        class="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-white/25 sm:h-20 sm:w-20"
      >
        <IconBase :name="playing ? 'pause' : 'play'" :size="32" />
      </span>
    </button>

    <!-- controls bar -->
    <div class="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-black/90 to-transparent p-4 sm:p-5">
      <input
        type="range"
        :min="0"
        :max="100"
        :value="progress"
        class="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25"
        :style="{ background: `linear-gradient(to right, #465fff ${progress}%, rgba(255,255,255,0.25) ${progress}%)` }"
        aria-label="Seek"
        @input="progress = Number(($event.target as HTMLInputElement).value)"
      />

      <div class="flex items-center gap-3 text-white">
        <button type="button" aria-label="Play/Pause" @click="playing = !playing">
          <IconBase :name="playing ? 'pause' : 'play'" :size="22" />
        </button>
        <button type="button" aria-label="Rewind" @click="progress = Math.max(0, progress - 5)">
          <IconBase name="skip-back" :size="20" />
        </button>
        <button type="button" aria-label="Forward" @click="progress = Math.min(100, progress + 5)">
          <IconBase name="skip-forward" :size="20" />
        </button>

        <div class="flex items-center gap-2">
          <button type="button" aria-label="Mute" @click="muted = !muted">
            <IconBase :name="muted || volume === 0 ? 'volume-x' : 'volume'" :size="20" />
          </button>
          <input
            type="range"
            :min="0"
            :max="100"
            :value="muted ? 0 : volume"
            class="hidden h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/25 sm:block"
            aria-label="Volume"
            @input="onVolume(($event.target as HTMLInputElement).value)"
          />
        </div>

        <span class="ml-1 text-xs tabular-nums text-white/80">
          {{ formatTimecode(current) }} / {{ formatTimecode(durationSeconds) }}
        </span>

        <div class="ml-auto flex items-center gap-3">
          <span class="hidden rounded border border-white/30 px-1.5 text-[10px] font-semibold sm:inline">{{
            t('player.subtitles')
          }}</span>
          <button type="button" :aria-label="t('player.quality')">
            <IconBase name="settings2" :size="20" />
          </button>
          <button type="button" aria-label="Fullscreen">
            <IconBase name="fullscreen" :size="20" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatTimecode } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    poster: string
    title: string
    subtitle?: string
    durationSeconds?: number
    initialProgress?: number
  }>(),
  { durationSeconds: 5400, initialProgress: 0 }
)

const { t } = useI18n()
const playing = ref(false)
const progress = ref(props.initialProgress)
const muted = ref(false)
const volume = ref(80)

const current = computed(() => Math.round((progress.value / 100) * props.durationSeconds))

function onVolume(value: string) {
  volume.value = Number(value)
  muted.value = false
}
</script>
