/**
 * Auth Middleware
 * Protects routes that require authentication
 */
export default defineNuxtRouteMiddleware((to) => {
  // Skip for public routes
  const publicRoutes = ['/auth/login', '/auth/forgot-password']

  if (publicRoutes.includes(to.path)) {
    return
  }

  // Check authentication on client side
  if (import.meta.client) {
    const hasToken =
      localStorage.getItem('auth_token') ||
      sessionStorage.getItem('auth_token')

    if (!hasToken) {
      return navigateTo('/auth/login')
    }
  }
})
