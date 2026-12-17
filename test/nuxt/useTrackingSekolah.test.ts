import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { TRACKING_PAGE_SIZE, useTrackingSekolah, useTrackingTable } from '~/composables/useTrackingSekolah'
import { useSession } from '~/composables/useSession'
import { BASE_URL, httpError, installFetch, networkError } from './utils/mockBackend'
import type { FakeResponse, RecordedCall } from './utils/mockBackend'
import { resetAuthState } from './utils/resetAuthState'
import { withSetup } from './utils/withSetup'

mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateToMock)

const loginAsSuperAdmin = () => {
  sessionStorage.setItem('auth_token', 'access-1')
  sessionStorage.setItem('user', JSON.stringify({ id: '1', name: 'SA', role: 'super_admin' }))
  useSession().hydrate(true)
}

beforeEach(() => {
  resetAuthState()
  navigateToMock.mockReset()
  loginAsSuperAdmin()
})

const school = (n: number) => ({ id: `s-${n}`, nama: `Sekolah ${n}`, npsn: String(10000000 + n), status: 'menunggu_verifikasi' })
const listPage = (page: number, total: number, count = Math.min(TRACKING_PAGE_SIZE, total)) => ({
  data: Array.from({ length: count }, (_, i) => school((page - 1) * TRACKING_PAGE_SIZE + i + 1)),
  total,
  page,
  limit: TRACKING_PAGE_SIZE,
  total_pages: Math.ceil(total / TRACKING_PAGE_SIZE)
})

describe('useTrackingSekolah (header counts)', () => {
  it('"Telah Terdaftar" is the summary total', async () => {
    const { calls } = installFetch(() => ({ data: { total: 7, by_status: {} } }))
    const stats = useTrackingSekolah()
    await stats.loadSummary()

    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/schools/summary`)
    expect(stats.registered.value).toBe(7)
    expect(stats.summaryStatus.value).toBe('ready')
  })

  it('a failure or a body without a number is an error, never 0 (EC-AS-041)', async () => {
    installFetch(() => { throw httpError(500) })
    const failed = useTrackingSekolah()
    await failed.loadSummary()
    expect(failed.summaryStatus.value).toBe('error')
    expect(failed.registered.value).toBeNull()

    installFetch(() => ({ data: {} }))
    const odd = useTrackingSekolah()
    await odd.loadSummary()
    expect(odd.summaryStatus.value).toBe('error')
  })

  it('only "Tautan Aktif" is marked as sample data', () => {
    const stats = useTrackingSekolah()
    expect(stats.isSample).toBe(true)
    expect(stats.activeLinks).toBe(142)
  })
})

describe('useTrackingTable', () => {
  it('asks #5 for 5 rows of page 1 with no filter, and shows them', async () => {
    const { calls } = installFetch(() => ({ data: listPage(1, 12) }))
    const { result: t } = withSetup(() => useTrackingTable())
    await t.load(1)

    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/schools`)
    expect(calls[0]!.headers.authorization).toBe('Bearer access-1')
    expect(calls[0]!.query).toEqual({ page: 1, limit: 5 })
    expect(t.rows.value).toHaveLength(5)
    expect(t.total.value).toBe(12)
    expect(t.totalPages.value).toBe(3)
    expect(t.status.value).toBe('ready')
  })

  it('a new status filter or search goes back to page 1 with the filter in the query', async () => {
    const { calls } = installFetch(call => ({ data: listPage(Number(call.query?.page ?? 1), 12) }))
    const { result: t } = withSetup(() => useTrackingTable())
    await t.load(1)
    t.goTo(2)
    await flushPromises()
    expect(t.page.value).toBe(2)

    t.statusFilter.value = 'rejected'
    await flushPromises()
    expect(calls.at(-1)!.query).toEqual({ status: 'rejected', page: 1, limit: 5 })
    expect(t.page.value).toBe(1)

    t.searchInput.value = '  merdeka '
    t.flush()
    await flushPromises()
    expect(calls.at(-1)!.query).toEqual({ status: 'rejected', search: 'merdeka', page: 1, limit: 5 })
    expect(t.shownFilters.value).toEqual({ search: 'merdeka', status: 'rejected' })
  })

  it('a search shorter than 3 characters does not filter', async () => {
    const { calls } = installFetch(() => ({ data: listPage(1, 1) }))
    const { result: t } = withSetup(() => useTrackingTable())
    await t.load(1)
    t.searchInput.value = 'sd'
    t.flush()
    await flushPromises()

    expect(t.tooShort.value).toBe(true)
    expect(calls.every(c => c.query?.search === undefined)).toBe(true)
  })

  it('an older answer that arrives late never replaces the newest one (EC-AS-030)', async () => {
    const pending: Array<{ call: RecordedCall, resolve: (r: FakeResponse) => void }> = []
    installFetch(call => new Promise<FakeResponse>((resolve) => { pending.push({ call, resolve }) }))
    const { result: t } = withSetup(() => useTrackingTable())

    void t.load(1) // unfiltered
    t.statusFilter.value = 'approved'
    await flushPromises()
    expect(pending).toHaveLength(2)

    pending[1]!.resolve({ data: { ...listPage(1, 1), data: [{ ...school(9), status: 'approved' }] } })
    await flushPromises()
    pending[0]!.resolve({ data: listPage(1, 12) })
    await flushPromises()

    expect(t.rows.value.map(r => r.id)).toEqual(['s-9'])
    expect(t.total.value).toBe(1)
  })

  it('a failed page change keeps the rows and page that were on screen (EC-AS-046)', async () => {
    installFetch((call) => {
      if (call.query?.page === 2) throw httpError(500)
      return { data: listPage(1, 12) }
    })
    const { result: t } = withSetup(() => useTrackingTable())
    await t.load(1)
    t.goTo(2)
    await flushPromises()

    expect(t.page.value).toBe(1)
    expect(t.rows.value).toHaveLength(5)
    expect(t.status.value).toBe('error')
    expect(t.error.value).toBe('Gagal memuat halaman. Silakan coba lagi.')
  })

  it('retry repeats the request that failed', async () => {
    let fail = true
    const { calls } = installFetch((call) => {
      if (call.query?.page === 2 && fail) throw httpError(500)
      return { data: listPage(Number(call.query?.page ?? 1), 12) }
    })
    const { result: t } = withSetup(() => useTrackingTable())
    await t.load(1)
    t.goTo(2)
    await flushPromises()
    fail = false
    await t.retry()

    expect(calls.at(-1)!.query).toEqual({ page: 2, limit: 5 })
    expect(t.page.value).toBe(2)
    expect(t.error.value).toBeNull()
  })

  it('first load: failure message, and a network-specific one when offline', async () => {
    installFetch(() => { throw httpError(500) })
    const { result: t } = withSetup(() => useTrackingTable())
    await t.load(1)
    expect(t.error.value).toBe('Gagal memuat data pendaftaran sekolah.')
    expect(t.rows.value).toEqual([])

    installFetch(() => { throw networkError() })
    await t.load(1)
    expect(t.error.value).toBe('Koneksi internet terputus. Periksa koneksi Anda dan coba lagi.')
  })

  it('goTo ignores pages outside the range', async () => {
    const { calls } = installFetch(() => ({ data: listPage(1, 3) }))
    const { result: t } = withSetup(() => useTrackingTable())
    await t.load(1)
    t.goTo(0)
    t.goTo(2)
    t.goTo(1)
    await flushPromises()
    expect(calls).toHaveLength(1)
  })

  it('resetFilters clears search and status', async () => {
    installFetch(() => ({ data: listPage(1, 1) }))
    const { result: t } = withSetup(() => useTrackingTable())
    t.searchInput.value = 'merdeka'
    t.statusFilter.value = 'rejected'
    t.resetFilters()
    await flushPromises()
    expect(t.searchInput.value).toBe('')
    expect(t.statusFilter.value).toBe('')
    expect(t.shownFilters.value).toEqual({ search: '', status: '' })
  })
})
