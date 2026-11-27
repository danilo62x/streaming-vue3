<template>
  <div class="space-y-6">
    <header>
      <h1 class="text-2xl font-bold text-heading">{{ t('settings.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('settings.subtitle') }}</p>
    </header>
    <div class="surface-card rounded-2xl border p-5">
      <Tabs v-model="tab" :tabs="tabDefs">
        <template #default="{ active }">
          <!-- Profile -->
          <div v-if="active === 0" class="max-w-lg space-y-5">
            <div class="flex items-center gap-4">
              <Avatar :src="auth.user?.avatar" :name="auth.user?.name" size="xl" />
              <div>
                <p class="font-medium text-heading">{{ auth.user?.name }}</p>
                <p class="text-sm text-muted">{{ auth.user?.role }}</p>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.name') }}</label>
              <input v-model="name" :class="inputClass" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.email') }}</label>
              <input v-model="email" type="email" :class="inputClass" />
            </div>
            <button type="button" :class="saveClass" @click="saveProfile">{{ t('common.save') }}</button>
          </div>

          <!-- Platform -->
          <div v-else-if="active === 1" class="max-w-lg space-y-5">
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.platformName') }}</label>
              <input v-model="platformName" :class="inputClass" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.supportEmail') }}</label>
              <input v-model="supportEmail" type="email" :class="inputClass" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.language') }}</label>
              <select :value="locale" :class="inputClass" @change="changeLang">
                <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
              </select>
            </div>
            <ToggleRow
              :title="t('settings.darkMode')"
              :desc="t('settings.darkModeDesc')"
              :model-value="ui.darkMode"
              @update:model-value="ui.setDarkMode($event)"
            />
            <ToggleRow :title="t('settings.autoplay')" :desc="t('settings.autoplayDesc')" v-model="autoplay" />
            <ToggleRow
              :title="t('settings.maturityFilter')"
              :desc="t('settings.maturityFilterDesc')"
              v-model="maturityFilter"
            />
            <button type="button" :class="saveClass" @click="ui.notifySuccess(t('settings.saved'))">{{ t('common.save') }}</button>
          </div>

          <!-- Notifications -->
          <div v-else class="max-w-lg space-y-5">
            <ToggleRow :title="t('settings.notifyNewTitles')" :desc="t('settings.notifyNewTitlesDesc')" v-model="notifs.newTitles" />
            <ToggleRow :title="t('settings.notifyBilling')" :desc="t('settings.notifyBillingDesc')" v-model="notifs.billing" />
            <ToggleRow :title="t('settings.notifyDigest')" :desc="t('settings.notifyDigestDesc')" v-model="notifs.digest" />
            <button type="button" :class="saveClass" @click="ui.notifySuccess(t('settings.saved'))">{{ t('common.save') }}</button>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { LANGUAGES, setLanguage, type LanguageCode } from '@/i18n'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import Avatar from '@/components/ui/Avatar.vue'
import ToggleRow from '@/components/app/ToggleRow.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('settings.title'))
const auth = useAuthStore()
const ui = useUiStore()

const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const autoplay = ref(true)
const maturityFilter = ref(false)
const platformName = ref('Streamly')
const supportEmail = ref('suporte@streamly.com')
const notifs = reactive({ newTitles: true, billing: true, digest: false })

const tab = ref(0)
const tabDefs = computed<TabItem[]>(() => [
  { label: t('settings.tabProfile'), icon: 'user' },
  { label: t('settings.tabPlatform'), icon: 'settings' },
  { label: t('settings.tabNotifications'), icon: 'bell' },
])

const inputClass = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body'
const saveClass = 'h-11 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600'

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value })
  ui.notifySuccess(t('settings.saved'))
}

function changeLang(e: Event) {
  setLanguage((e.target as HTMLSelectElement).value as LanguageCode)
}
</script>
