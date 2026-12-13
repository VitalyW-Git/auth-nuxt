import type { AuthStore } from '~/stores/AuthStore'

// Один AuthStore создаётся плагином для текущего Nuxt-приложения.
export const useAuth = (): AuthStore => useNuxtApp().$auth
