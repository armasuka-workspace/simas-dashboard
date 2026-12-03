/**
 * Global route guard. Only wires `decide()` (app/api/core/route-policy.ts) into Nuxt.
 * Client-only, like the middleware it replaces: the session does not exist on the server.
 * UX only; the backend still enforces roles.
 */
import { decide } from '~/api/core/route-policy'

export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return

  const decision = decide(to.path, useSession().summary.value)
  if (!decision.allow) return navigateTo(decision.redirect)
})
