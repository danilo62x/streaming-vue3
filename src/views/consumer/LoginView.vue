<template>
  <AuthShell :title="t('auth.loginTitle')" :subtitle="t('auth.loginSubtitle')">
    <form class="space-y-4" @submit="onSubmit">
      <FormField :label="t('auth.email')" name="email" type="email" :placeholder="t('auth.emailPlaceholder')" />
      <div class="relative">
        <FormField
          :label="t('auth.password')"
          name="password"
          :type="showPw ? 'text' : 'password'"
          :placeholder="t('auth.passwordPlaceholder')"
        />
        <button
          type="button"
          class="absolute right-3 top-9 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          @click="showPw = !showPw"
        >
          <IconBase :name="showPw ? 'eye-off' : 'eye'" :size="18" />
        </button>
      </div>
      <button
        type="submit"
        :disabled="isSubmitting"
        class="h-11 w-full rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {{ isSubmitting ? t('common.loading') : t('auth.signIn') }}
      </button>
    </form>

    <p class="mt-5 text-center text-sm text-muted">
      {{ t('auth.noAccount') }}
      <RouterLink to="/registro" class="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
        {{ t('auth.createOne') }}
      </RouterLink>
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore, DEMO_CREDENTIALS } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import AuthShell from '@/components/consumer/AuthShell.vue'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('auth.loginTitle'))
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()
const showPw = ref(false)

const redirect = computed(() => (route.query.redirect as string) || '/app')

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      email: yup.string().email(t('auth.invalidEmail')).required(t('auth.required')),
      password: yup.string().min(6, t('auth.minPassword')).required(t('auth.required')),
    })
  )
)

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: { email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password },
})

const onSubmit = handleSubmit(async (values) => {
  const ok = await auth.login(values.email, values.password)
  if (ok) {
    ui.notifySuccess(t('auth.welcome', { name: values.email.split('@')[0] }))
    router.push(redirect.value)
  }
})
</script>
