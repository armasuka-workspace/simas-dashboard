import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useVerifikasiSekolah } from '~/composables/useVerifikasiSekolah'
import { useSession } from '~/composables/useSession'
import { BASE_URL, httpError, installFetch, networkError } from './utils/mockBackend'
import type { FakeHandler, RecordedCall } from './utils/mockBackend'
import { resetAuthState } from './utils/resetAuthState'

mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateToMock)

beforeEach(() => {
  resetAuthState()
  navigateToMock.mockReset()
  sessionStorage.setItem('auth_token', 'access-1')
  sessionStorage.setItem('user', JSON.stringify({ id: '1', name: 'SA', role: 'super_admin' }))
  useSession().hydrate(true)
})

afterEach(() => {
  vi.restoreAllMocks()
})

/** Shaped like the real #6 answer (backend-simas-test, 2026-12-16) */
const SCHOOL = {
  id: 's-1',
  nama: 'Bantargebang School of GS',
  npsn: '09187364',
  status: 'menunggu_verifikasi',
  provinsi_id: '32',
  kabupaten_kota_id: '32.75',
  email: 'sekolah@example.sch.id',
  telepon: '082212345678',
  akta_pendirian_url: 's3://bucket/akta.pdf',
  nib_url: 's3://bucket/nib.pdf',
  sk_pendirian_url: 's3://bucket/sk.pdf',
  siop_url: 's3://bucket/siop.pdf',
  updated_at: '2026-12-15T07:19:45.017132Z'
}
const LOGS = [
  { id: 'l-1', sekolah_id: 's-1', status_lama: 'pengajuan', status_baru: 'menunggu_verifikasi', catatan: 'Dokumen legalitas telah diupload', created_at: '2026-12-14T07:12:47.455177Z' }
]

const isPath = (call: RecordedCall, path: string) => call.url === `${BASE_URL}${path}`

/** Routes like the backend; `overrides` replace single routes */
const backend = (school: Record<string, unknown> = SCHOOL, overrides: Partial<Record<string, FakeHandler>> = {}): FakeHandler => (call) => {
  for (const [path, handler] of Object.entries(overrides)) if (isPath(call, path)) return handler!(call)
  if (isPath(call, '/api/v1/schools/s-1') && call.method === 'GET') return { data: { sekolah: school, state_logs: LOGS } }
  if (isPath(call, '/api/v1/regions/provinces')) return { data: { data: [{ code: '31', name: 'DKI Jakarta' }, { code: '32', name: 'Jawa Barat' }] } }
  if (isPath(call, '/api/v1/regions/regencies')) return { data: { data: [{ code: '32.75', name: 'Kota Bekasi' }] } }
  if (isPath(call, '/api/v1/schools/s-1/verify')) {
    const body = call.body as { status_baru: string }
    return { data: { ...school, status: body.status_baru } }
  }
  if (isPath(call, '/api/v1/schools/s-1/legal-documents')) return { data: { nib_url: 'https://s3.example/nib.pdf?sig=1' } }
  throw httpError(404, { code: 'not_found', message: 'nope' })
}

const setup = async (handler: FakeHandler = backend()) => {
  const { calls } = installFetch(handler)
  const v = useVerifikasiSekolah(() => 's-1')
  await v.load()
  await flushPromises()
  return { v, calls }
}

const puts = (calls: RecordedCall[]) => calls.filter(c => c.method === 'PUT')

describe('useVerifikasiSekolah: detail', () => {
  it('loads the school, its history, the submission date and the region names', async () => {
    const { v, calls } = await setup()

    expect(calls[0]!.url).toBe(`${BASE_URL}/api/v1/schools/s-1`)
    expect(calls[0]!.headers.authorization).toBe('Bearer access-1')
    expect(v.status.value).toBe('ready')
    expect(v.school.value?.nama).toBe('Bantargebang School of GS')
    expect(v.logs.value).toHaveLength(1)
    expect(v.submitted.value).toBe('2026-12-14T07:12:47.455177Z')
    expect(v.location.value).toBe('Kota Bekasi, Jawa Barat')
    expect(calls.find(c => c.url.endsWith('/regions/regencies'))!.query).toEqual({ parent_id: '32' })
    expect(v.missing.value).toEqual([])
    expect(v.canDecide.value).toBe(true)
  })

  it('region names are optional: a failure leaves "-" and the page still loads', async () => {
    const { v } = await setup(backend(SCHOOL, {
      '/api/v1/regions/provinces': () => { throw httpError(500) },
      '/api/v1/regions/regencies': () => { throw httpError(500) }
    }))
    expect(v.status.value).toBe('ready')
    expect(v.location.value).toBe('-')
  })

  it('404 is "not found" (EC-AS-047), other failures can be retried (EC-AS-049)', async () => {
    const { v } = await setup(() => { throw httpError(404, { code: 'sekolah_not_found', message: 'Sekolah tidak ditemukan' }) })
    expect(v.status.value).toBe('not_found')
    expect(v.loadError.value).toBe('Data pendaftaran sekolah tidak ditemukan.')

    const failed = await setup(() => { throw httpError(500) })
    expect(failed.v.status.value).toBe('error')
    expect(failed.v.loadError.value).toBe('Gagal memuat detail pendaftaran sekolah.')
  })

  it('a reload that gets 404 drops the school it showed before', async () => {
    let gone = false
    const { v } = await setup(backend(SCHOOL, {
      '/api/v1/schools/s-1': (call) => {
        if (gone) throw httpError(404, { code: 'sekolah_not_found', message: 'Sekolah tidak ditemukan' })
        return backend()(call)
      }
    }))
    expect(v.school.value?.id).toBe('s-1')

    gone = true
    await v.reload()
    await flushPromises()

    expect(v.status.value).toBe('not_found')
    expect(v.school.value).toBeNull()
    expect(v.logs.value).toEqual([])
  })

  it('a missing document is listed and blocks "Terima" (FR-AS-25)', async () => {
    const { v } = await setup(backend({ ...SCHOOL, siop_url: '' }))
    expect(v.missing.value.map(d => d.key)).toEqual(['siop_url'])
    v.note.value = 'Lengkap'
    expect(v.checkDecision('approved')).toBe('Pengajuan tidak dapat disetujui karena berkas belum lengkap.')
    // Tolak / Perlu Revisi stay possible
    expect(v.checkDecision('needs_revision')).toBeNull()
  })
})

describe('useVerifikasiSekolah: decision', () => {
  it('requires a note that is not only spaces, without calling the backend (EC-AS-070/071)', async () => {
    const { v, calls } = await setup()

    expect(await v.decide('rejected')).toBe(false)
    expect(v.noteError.value).toBe('Alasan penolakan wajib diisi.')
    expect(await v.decide('needs_revision')).toBe(false)
    expect(v.noteError.value).toBe('Alasan revisi wajib diisi.')
    // the PRD makes it optional for Terima, but #9 requires `catatan`
    expect(await v.decide('approved')).toBe(false)
    expect(v.noteError.value).toBe('Catatan wajib diisi.')

    v.note.value = '   '
    expect(await v.decide('rejected')).toBe(false)
    expect(v.noteError.value).toBe('Masukkan alasan penolakan yang valid.')
    expect(puts(calls)).toHaveLength(0)
  })

  it.each([
    ['an empty identity field', { telepon: '' }, 'Data identitas sekolah belum lengkap.'],
    ['an NPSN that is not 8 digits', { npsn: '1234567' }, 'NPSN sekolah tidak valid.']
  ])('%s blocks "Terima" only (EC-AS-050/051)', async (_name, patch, message) => {
    const { v, calls } = await setup(backend({ ...SCHOOL, ...patch }))
    v.note.value = 'Ok'
    expect(v.identityIssues.value).toEqual([message])
    expect(await v.decide('approved')).toBe(false)
    expect(v.decisionError.value).toBe(message)
    expect(v.checkDecision('rejected')).toBeNull()
    expect(puts(calls)).toHaveLength(0)
  })

  it.each(['approved', 'needs_revision', 'rejected'] as const)('%s: PUT #9 with the trimmed note, then reload', async (decision) => {
    const { v, calls } = await setup()
    v.note.value = '  Catatan verifikasi  '

    expect(await v.decide(decision)).toBe(true)
    await flushPromises()

    const put = puts(calls)
    expect(put).toHaveLength(1)
    expect(put[0]!.url).toBe(`${BASE_URL}/api/v1/schools/s-1/verify`)
    expect(put[0]!.body).toEqual({ status_baru: decision, catatan: 'Catatan verifikasi' })
    expect(v.note.value).toBe('')
    expect(v.decisionDone.value).toBe(`Keputusan tersimpan: ${decision === 'approved' ? 'Terverifikasi' : decision === 'rejected' ? 'Ditolak' : 'Perlu Revisi'}.`)
    // fresh detail after the decision
    expect(calls.filter(c => c.method === 'GET' && isPath(c, '/api/v1/schools/s-1'))).toHaveLength(2)
  })

  it('only one decision is sent when clicked twice (FR-AS-27)', async () => {
    const { v, calls } = await setup()
    v.note.value = 'Ok'
    await Promise.all([v.decide('approved'), v.decide('approved')])
    expect(puts(calls)).toHaveLength(1)
  })

  it('no decision unless the school is waiting for verification', async () => {
    const { v, calls } = await setup(backend({ ...SCHOOL, status: 'approved' }))
    v.note.value = 'Ok'
    expect(v.canDecide.value).toBe(false)
    expect(await v.decide('rejected')).toBe(false)
    expect(v.decisionError.value).toBe('Pengajuan sekolah ini sudah diverifikasi.') // EC-AS-072
    expect(puts(calls)).toHaveLength(0)
  })

  it('409: someone else decided first; the note stays and further decisions wait for a reload (FR-AS-29)', async () => {
    const { v, calls } = await setup(backend(SCHOOL, {
      '/api/v1/schools/s-1/verify': () => { throw httpError(409, { code: 'conflict', message: 'x' }) }
    }))
    v.note.value = 'Ditolak'
    expect(await v.decide('rejected')).toBe(false)

    expect(v.stale.value).toBe(true)
    expect(v.decisionError.value).toBe('Pengajuan telah diperbarui oleh Admin lain. Silakan muat ulang halaman.')
    expect(v.note.value).toBe('Ditolak')

    expect(await v.decide('rejected')).toBe(false)
    expect(puts(calls)).toHaveLength(1)

    await v.reload()
    expect(v.stale.value).toBe(false)
  })

  it.each([
    ['offline: the outcome is unknown, no automatic retry (EC-AS-081)', () => networkError(), 'Status verifikasi belum dapat dikonfirmasi. Silakan muat ulang data.'],
    ['400 with a server message shows it', () => httpError(400, { code: 'invalid_request', message: 'Dokumen belum lengkap' }), 'Dokumen belum lengkap'],
    ['503', () => httpError(503), 'Layanan sedang tidak tersedia. Silakan coba kembali nanti.'],
    ['other errors', () => httpError(500), 'Gagal menolak pengajuan sekolah. Silakan coba lagi.']
  ])('%s', async (_name, error, message) => {
    const { v, calls } = await setup(backend(SCHOOL, { '/api/v1/schools/s-1/verify': () => { throw error() } }))
    v.note.value = 'Alasan'
    expect(await v.decide('rejected')).toBe(false)
    expect(v.decisionError.value).toBe(message)
    expect(v.note.value).toBe('Alasan') // EC-AS-074: the note is kept
    expect(puts(calls)).toHaveLength(1)
  })
})

describe('useVerifikasiSekolah: documents', () => {
  const fakeTab = () => ({ close: vi.fn(), opener: {} as unknown, location: { href: '' } })

  it('opens a tab inside the click, then points it at a fresh presigned URL', async () => {
    const tab = fakeTab()
    const open = vi.spyOn(window, 'open').mockImplementation(() => tab as unknown as Window)
    const { v, calls } = await setup()

    await v.openDocument('nib_url')

    expect(open).toHaveBeenCalledWith('', '_blank')
    expect(calls.at(-1)!.url).toBe(`${BASE_URL}/api/v1/schools/s-1/legal-documents`)
    expect(tab.location.href).toBe('https://s3.example/nib.pdf?sig=1')
    expect(tab.opener).toBeNull()
    expect(v.docError.value).toBeNull()
    expect(v.openingDoc.value).toBeNull()
  })

  it('closes the tab and explains when the document has no URL or the request fails', async () => {
    const tab = fakeTab()
    vi.spyOn(window, 'open').mockImplementation(() => tab as unknown as Window)
    const { v } = await setup()
    await v.openDocument('siop_url') // not in the #7 answer
    expect(tab.close).toHaveBeenCalled()
    expect(v.docError.value).toBe('Dokumen tidak ditemukan.')

    const tab2 = fakeTab()
    vi.spyOn(window, 'open').mockImplementation(() => tab2 as unknown as Window)
    const failing = await setup(backend(SCHOOL, { '/api/v1/schools/s-1/legal-documents': () => { throw httpError(500) } }))
    await failing.v.openDocument('nib_url')
    expect(tab2.close).toHaveBeenCalled()
    expect(failing.v.docError.value).toBe('Gagal menampilkan dokumen. Silakan coba lagi.')
  })

  it('says so when the browser blocks the new tab', async () => {
    vi.spyOn(window, 'open').mockImplementation(() => null)
    const { v } = await setup()
    await v.openDocument('nib_url')
    expect(v.docError.value).toBe('Tab baru diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.')
  })
})
