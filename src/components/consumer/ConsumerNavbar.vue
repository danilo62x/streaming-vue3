<template>
  <header
    class="fixed top-0 z-40 w-full transition-colors duration-300"
    :class="
      solid
        ? 'border-b border-white/10 bg-gray-950/85 backdrop-blur-md'
        : 'bg-gradient-to-b from-black/70 to-transparent'
    "
  >
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 text-white sm:px-6 lg:px-8">
      <RouterLink to="/" class="flex items-center gap-2.5">
        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">
          <IconBase name="play" :size="18" />
        </span>
        <span class="text-lg font-bold tracking-tight">{{ t('brand') }}</span>
      </RouterLink>

      <nav class="ml-4 hidden items-center gap-1 lg:flex">
        <RouterLink to="/" :class="navClass(route.path === '/')">{{ t('nav.home') }}</RouterLink>
        <RouterLink to="/browse" :class="navClass(route.path.startsWith('/browse'))">{{ t('nav.browse') }}</RouterLink>
        <RouterLink to="/minha-lista" :class="navClass(route.path.startsWith('/minha-lista'))">{{ t('nav.myList') }}</RouterLink>
        <RouterLink to="/planos" :class="navClass(route.path.startsWith('/planos'))">{{ t('nav.plans') }}</RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-1 sm:gap-2">
        <form class="hidden items-center sm:flex" @submit.prevent="submitSearch">
          <div
            class="flex items-center overflow-hidden rounded-full transition-all"
            :class="searchOpen ? 'w-56 border border-white/30 bg-black/40 px-3' : 'w-10'"
          >
            <button
              type="button"
              class="flex h-10 w-10 shrink-0 items-center justify-center text-white/80 hover:text-white"
              :aria-label="t('common.search')"
              @click="searchOpen = !searchOpen"
            >
              <IconBase name="search" :size="18" />
            </button>
            <input
              v-if="searchOpen"
              ref="searchInput"
              v-model="query"
              :placeholder="t('common.searchPlaceholder')"
              class="h-10 w-full bg-transparent text-sm text-white placeholder:text-white/50 outline-none"
            />
          </div>
        </form>

        <button
          type="button"
          :aria-label="t('common.theme')"
          class="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
          @click="ui.toggleDarkMode()"
        >
          <IconBase :name="ui.darkMode ? 'sun' : 'moon'" :size="18" />
        </button>
        <LanguageSwitcher />

        <template v-if="auth.isAuthenticated">
          <div class="relative" ref="menuRef">
            <button type="button" class="ml-1 flex items-center gap-2" @click="menuOpen = !menuOpen">
              <Avatar :src="auth.user?.avatar" :name="auth.user?.name" size="sm" />
              <IconBase name="chevron-down" :size="16" class="hidden text-white/70 sm:block" />
            </button>
            <div v-if="menuOpen" class="surface-card absolute right-0 mt-3 w-52 rounded-xl border py-1 shadow-theme-lg">
              <div class="border-b border-themed px-4 py-3">
                <p class="text-sm font-medium text-heading">{{ auth.user?.name }}</p>
                <p class="truncate text-xs text-muted">{{ auth.user?.email }}</p>
              </div>
              <RouterLink
                to="/app"
                class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                @click="menuOpen = false"
              >
                <IconBase name="dashboard" :size="16" /> {{ t('nav.manage') }}
              </RouterLink>
              <RouterLink
                to="/minha-lista"
                class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                @click="menuOpen = false"
              >
                <IconBase name="plus" :size="16" /> {{ t('nav.myList') }}
              </RouterLink>
            </div>
          </div>
        </template>
        <template v-else>
          <RouterLink
            to="/login"
            class="hidden h-10 items-center rounded-lg px-3 text-sm font-medium text-white/80 transition hover:text-white sm:flex"
          >
            {{ t('nav.login') }}
          </RouterLink>
          <RouterLink
            to="/registro"
            class="flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('nav.register') }}
          </RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import IconBase from '@/components/ui/IconBase.vue'
import LanguageSwitcher from '@/components/ui/LanguageSwitcher.vue'
import Avatar from '@/components/ui/Avatar.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const auth = useAuthStore()

const query = ref('')
const scrolled = ref(false)
const searchOpen = ref(false)
const menuOpen = ref(false)
const menuRef = ref<HTMLElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)

// Pages that render a full-bleed hero behind the navbar.
const overHero = computed(() => route.path === '/' || route.path.startsWith('/titulo/'))
const solid = computed(() => scrolled.value || !overHero.value)

const linkBase = 'rounded-lg px-3 py-2 text-sm font-medium transition'
function navClass(active: boolean): string {
  return `${linkBase} ${active ? 'text-white' : 'text-white/70 hover:text-white'}`
}

function submitSearch() {
  const q = query.value.trim()
  if (q) router.push(`/browse?q=${encodeURIComponent(q)}`)
  searchOpen.value = false
}

watch(searchOpen, (open) => {
  if (open) nextTick(() => searchInput.value?.focus())
})

function onScroll() {
  scrolled.value = window.scrollY > 24
}
function onClick(e: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) menuOpen.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll)
  document.addEventListener('click', onClick)
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('click', onClick)
})
</script>
