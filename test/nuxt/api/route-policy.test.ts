import { describe, expect, it } from 'vitest'
import { decide, findPolicy, resolvePostLoginPath } from '~/api/core/route-policy'
import type { SessionSummary } from '~/api/core/route-policy'

const as = (role: SessionSummary['role']): SessionSummary => ({ role })
const allow = { allow: true }
const to = (redirect: string) => ({ allow: false, redirect })

describe('decide: public pages are always reachable (also when logged in, D8 deferred)', () => {
  it.each(['/auth/login', '/auth/login-super-admin', '/auth/update-password', '/register-sekolah', '/register-sekolah/'])('%s', (path) => {
    expect(decide(path, null)).toEqual(allow)
    expect(decide(path, as('guru' as never))).toEqual(allow)
    expect(decide(path, as('super_admin'))).toEqual(allow)
  })
})

describe('decide: not logged in', () => {
  it.each(['/super-admin/dashboard', '/admin-sekolah/dashboard', '/guru/dashboard', '/guru', '/'])('%s -> /auth/login (plain path, as before)', (path) => {
    expect(decide(path, null)).toEqual(to('/auth/login'))
  })
})

describe('decide: role matrix', () => {
  const areas = [
    ['/super-admin/dashboard', 'super_admin'],
    ['/admin-sekolah/dashboard', 'admin_sekolah'],
    ['/guru/dashboard', 'tenaga_pendidik']
  ] as const
  const homes = {
    super_admin: '/super-admin/dashboard',
    admin_sekolah: '/admin-sekolah/dashboard',
    tenaga_pendidik: '/guru/dashboard'
  }

  it.each(areas)('%s is open to %s', (path, role) => {
    expect(decide(path, as(role))).toEqual(allow)
  })

  for (const [path, owner] of areas) {
    for (const role of ['super_admin', 'admin_sekolah', 'tenaga_pendidik'] as const) {
      if (role === owner) continue
      it(`${role} opening ${path} is sent to their own dashboard (no logout)`, () => {
        expect(decide(path, as(role))).toEqual(to(homes[role]))
      })
    }
  }

  it('sub-paths follow the area, trailing slash included', () => {
    expect(decide('/super-admin/schools/12', as('tenaga_pendidik'))).toEqual(to('/guru/dashboard'))
    expect(decide('/guru/', as('tenaga_pendidik'))).toEqual(allow)
  })

  it('a session without a recognized role cannot enter role areas', () => {
    expect(decide('/guru/dashboard', as(null))).toEqual(to('/auth/login'))
  })
})

describe('decide: index page', () => {
  it.each([
    ['super_admin', '/super-admin/dashboard'],
    ['admin_sekolah', '/admin-sekolah/dashboard'],
    ['tenaga_pendidik', '/guru/dashboard']
  ] as const)('/ sends %s to %s', (role, home) => {
    expect(decide('/', as(role))).toEqual(to(home))
  })

  it('/ with an unknown role stays (as before)', () => {
    expect(decide('/', as(null))).toEqual(allow)
  })
})

describe('decide: paths without a policy are left to Nuxt (404 page keeps working)', () => {
  it.each(['/nope', '/gurux', '/auth/forgot-password', '/auth/login-other', '/superadmin'])('%s', (path) => {
    expect(findPolicy(path)).toBeUndefined()
    expect(decide(path, null)).toEqual(allow)
  })

  it('matches whole segments only', () => {
    expect(findPolicy('/guru')?.prefix).toBe('/guru')
    expect(findPolicy('/guru/x')?.prefix).toBe('/guru')
    expect(findPolicy('/gurux')).toBeUndefined()
  })
})

describe('resolvePostLoginPath', () => {
  it.each([
    ['super_admin', '/super-admin/dashboard'],
    ['admin_sekolah', '/admin-sekolah/dashboard'],
    ['tenaga_pendidik', '/guru/dashboard'],
    ['wali_murid', '/auth/login'],
    [undefined, '/auth/login'],
    [null, '/auth/login']
  ])('%s -> %s', (role, path) => {
    expect(resolvePostLoginPath(role)).toBe(path)
  })
})
