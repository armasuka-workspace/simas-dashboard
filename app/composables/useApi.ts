/**
 * The API services, built once per app instance by `plugins/api.ts`.
 * Usage: `const api = useApi(); await api.auth.loginInternal(...)`
 */
export const useApi = () => useNuxtApp().$api
