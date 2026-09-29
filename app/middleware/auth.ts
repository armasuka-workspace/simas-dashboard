/**
 * Auth Middleware
 * Protects routes that require authentication
 */

// Storage keys - must match useAuth.ts
const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'user'
} as const

// Public routes (no auth required)
const publicRoutes = [
  '/auth/login',
  '/auth/login-super-admin',
  '/auth/forgot-password',
  '/auth/update-password'
]

// Role-based dashboard redirects
const roleDashboards: Record<string, string> = {
  super_admin: '/super-admin/dashboard',
  admin_sekolah: '/admin-sekolah/dashboard',
  tenaga_pendidik: '/guru/dashboard'
}

export default defineNuxtRouteMiddleware((to) => {
  // Skip for public routes
  if (publicRoutes.includes(to.path)) {
    return
  }

  // Check authentication on client side
  if (import.meta.client) {
    const token =
      localStorage.getItem(STORAGE_KEYS.TOKEN) ||
      sessionStorage.getItem(STORAGE_KEYS.TOKEN)

    if (!token) {
      return navigateTo('/auth/login')
    }

    // If trying to access root or /dashboard, redirect based on role
    if (to.path === '/' || to.path === '/dashboard') {
      const userStr =
        localStorage.getItem(STORAGE_KEYS.USER) ||
        sessionStorage.getItem(STORAGE_KEYS.USER)

      if (userStr) {
        try {
          const user = JSON.parse(userStr)
          const dashboardPath = roleDashboards[user.role]
          if (dashboardPath) {
            return navigateTo(dashboardPath)
          }
        } catch {
          // Invalid user data, proceed to default dashboard
        }
      }
    }
  }
})

/**
 * Role-specific middleware helpers
 */
export const requireRole = (allowedRoles: string[]) => {
  return defineNuxtRouteMiddleware((to) => {
    if (import.meta.client) {
      const userStr =
        localStorage.getItem(STORAGE_KEYS.USER) ||
        sessionStorage.getItem(STORAGE_KEYS.USER)

      if (!userStr) {
        return navigateTo('/auth/login')
      }

      try {
        const user = JSON.parse(userStr)
        if (!allowedRoles.includes(user.role)) {
          // Redirect to user's own dashboard
          const dashboardPath = roleDashboards[user.role]
          if (dashboardPath) {
            return navigateTo(dashboardPath)
          }
          return navigateTo('/auth/login')
        }
      } catch {
        return navigateTo('/auth/login')
      }
    }
  })
}
