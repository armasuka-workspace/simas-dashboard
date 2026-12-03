/**
 * Route policy (architecture Part 9): pure data + a pure function, no Nuxt imports.
 *
 * Client guards are UX, not security: the backend still enforces every role (401/403).
 *
 * Rules kept from the current app (no behavior change beyond the role check):
 * - public pages are always reachable, also when logged in (redirecting authenticated users away from
 *   /auth/login is decision D8, deferred, so it is NOT done here);
 * - not logged in -> /auth/login (plain path, as before);
 * - paths with no policy entry are left to Nuxt (so unknown URLs still show the 404 page).
 */
import { isUserRole } from '../types/auth'
import type { UserRole } from '../types/auth'

export type RouteAccess = 'public' | 'authenticated' | { roles: readonly UserRole[] }

export interface RoutePolicyEntry {
  /** Matches the path itself and anything below it, on whole segments ('/guru' matches '/guru/x', not '/gurux') */
  prefix: string
  /** Match the path exactly instead of as a prefix */
  exact?: boolean
  access: RouteAccess
}

export const ROUTE_POLICY: readonly RoutePolicyEntry[] = [
  { prefix: '/auth/login', access: 'public' },
  { prefix: '/auth/login-super-admin', access: 'public' },
  { prefix: '/auth/update-password', access: 'public' }, // needs ?token (temp token); the page redirects if it is missing
  { prefix: '/register-sekolah', access: 'public' }, // needs ?token (invitation)
  { prefix: '/super-admin', access: { roles: ['super_admin'] } },
  { prefix: '/admin-sekolah', access: { roles: ['admin_sekolah'] } },
  { prefix: '/guru', access: { roles: ['tenaga_pendidik'] } },
  { prefix: '/', exact: true, access: 'authenticated' } // index page: sends the user to their own dashboard
]

/** Where each role lands. Used after login and when a role opens another role's area. */
export const ROLE_HOME: Readonly<Record<UserRole, string>> = {
  super_admin: '/super-admin/dashboard',
  admin_sekolah: '/admin-sekolah/dashboard',
  tenaga_pendidik: '/guru/dashboard'
}

export const LOGIN_PATH = '/auth/login'

/**
 * Landing page after a successful login or password update.
 * `redirect_to` from the backend is not used yet: its values are undocumented (contract gap G14).
 * Unknown roles go to the login page.
 */
export function resolvePostLoginPath(role: string | null | undefined): string {
  return isUserRole(role) ? ROLE_HOME[role] : LOGIN_PATH
}

/** What the guard needs to know about the current session */
export interface SessionSummary {
  /** `null` when the stored user has no recognized role */
  role: UserRole | null
}

export type RouteDecision = { allow: true } | { allow: false, redirect: string }

const matches = (entry: RoutePolicyEntry, path: string) =>
  entry.exact
    ? path === entry.prefix
    : path === entry.prefix || path.startsWith(`${entry.prefix}/`)

export function findPolicy(path: string): RoutePolicyEntry | undefined {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path
  return ROUTE_POLICY.find(entry => matches(entry, clean))
}

/** `session` is `null` when nobody is logged in */
export function decide(path: string, session: SessionSummary | null): RouteDecision {
  const policy = findPolicy(path)
  if (!policy || policy.access === 'public') return { allow: true }
  if (!session) return { allow: false, redirect: LOGIN_PATH }

  if (policy.access === 'authenticated') {
    // The index page sends users to their own dashboard; with an unknown role it stays where it is (as before).
    return session.role ? { allow: false, redirect: ROLE_HOME[session.role] } : { allow: true }
  }

  if (!session.role) return { allow: false, redirect: LOGIN_PATH }
  if (policy.access.roles.includes(session.role)) return { allow: true }
  // Wrong role: go to the user's own home. No error page, no logout (the session is valid).
  return { allow: false, redirect: ROLE_HOME[session.role] }
}
