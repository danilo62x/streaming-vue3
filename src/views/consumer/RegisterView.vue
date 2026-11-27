<template>
  <AuthShell :title="t('auth.registerTitle')" :subtitle="t('auth.registerSubtitle')">
    <form class="space-y-4" @submit="onSubmit">
      <FormField :label="t('auth.name')" name="name" :placeholder="t('auth.namePlaceholder')" />
      <FormField :label="t('auth.email')" name="email" type="email" :placeholder="t('auth.emailPlaceholder')" />
      <FormField :label="t('auth.password')" name="password" type="password" :placeholder="t('auth.passwordPlaceholder')" />
      <button
        type="submit"
        :disabled="isSubmitting"
        class="h-11 w-full rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {{ isSubmitting ? t('common.loading') : t('auth.signUp') }}
      </button>
    </form>

    <p class="mt-5 text-center text-sm text-muted">
      {{ t('auth.hasAccount') }}
      <RouterLink to="/login" class="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
        {{ t('auth.doLogin') }}
      </RouterLink>
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import AuthShell from '@/components/consumer/AuthShell.vue'
import FormField from '@/components/ui/FormField.vue'

const { t } = useI18n()
usePageTitle(() => t('auth.registerTitle'))
const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('auth.required')),
      email: yup.string().email(t('auth.invalidEmail')).required(t('auth.required')),
      password: yup.string().min(6, t('auth.minPassword')).required(t('auth.required')),
    })
  )
)

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: { name: '', email: '', password: '' },
})

const onSubmit = handleSubmit(async (values) => {
  const ok = await auth.register(values.name, values.email, values.password)
  if (ok) {
    ui.notifySuccess(t('auth.welcome', { name: values.name }))
    router.push('/app')
  }
})
</script>
