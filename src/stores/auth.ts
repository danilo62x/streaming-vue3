import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  id: number
  name: string
  email: string
  avatar?: string
  role?: string
}

/** Suggested demo account shown on the login screen. Any email/password works. */
export const DEMO_CREDENTIALS = { email: 'admin@stream.com', password: 'demo123' }

function nameFromEmail(email: string): string {
  const raw = email.split('@')[0].replace(/[._-]/g, ' ') || 'Usuário'
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

export const useAuthStore = defineStore(
  'auth',
  () => {
    const user = ref<User | null>(null)

    const isAuthenticated = computed(() => user.value !== null)

    // Mock auth: any non-empty email/password logs in.
    async function login(email: string, password: string): Promise<boolean> {
      await new Promise((r) => setTimeout(r, 400))
      if (!email || !password) return false
      user.value = {
        id: 1,
        name: nameFromEmail(email),
        email,
        avatar: 'https://i.pravatar.cc/240?img=12',
        role: 'Gestor de conteúdo',
      }
      return true
    }

    async function register(name: string, email: string, password: string): Promise<boolean> {
      await new Promise((r) => setTimeout(r, 400))
      if (!name || !email || !password) return false
      user.value = { id: 1, name, email, avatar: 'https://i.pravatar.cc/240?img=12', role: 'Gestor de conteúdo' }
      return true
    }

    function logout() {
      user.value = null
    }

    function updateProfile(patch: Partial<User>) {
      if (!user.value) return
      user.value = { ...user.value, ...patch }
    }

    return {
      user,
      isAuthenticated,
      login,
      register,
      logout,
      updateProfile,
    }
  },
  {
    persist: {
      key: 'st-auth',
      pick: ['user'],
    },
  }
)
