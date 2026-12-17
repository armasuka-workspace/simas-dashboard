import { describe, expect, it } from 'vitest'
import {
  formatDateTimeWib,
  documentFileName,
  formatDateWib,
  identityProblems,
  formatTimeWib,
  initialsOf,
  LEGAL_DOCUMENTS,
  missingDocuments,
  pageWindow,
  rangeText,
  schoolStatusMeta,
  SCHOOL_STATUS_META,
  STATUS_FILTER_OPTIONS,
  submittedAt
} from '~/utils/sekolah'
import { SCHOOL_STATUSES } from '~/api/types/school'
import type { SchoolStateLog } from '~/api/types/school'

describe('school status labels', () => {
  it('has a label for every backend status, and the filter offers each one once', () => {
    expect(Object.keys(SCHOOL_STATUS_META).sort()).toEqual([...SCHOOL_STATUSES].sort())
    expect(STATUS_FILTER_OPTIONS.map(o => o.value).filter(Boolean).sort()).toEqual([...SCHOOL_STATUSES].sort())
  })

  it.each([
    ['menunggu_verifikasi', 'Menunggu', 'pending'],
    ['needs_revision', 'Perlu Revisi', 'warning'],
    ['approved', 'Terverifikasi', 'success'],
    ['rejected', 'Ditolak', 'danger']
  ])('%s -> %s', (status, label, tone) => {
    expect(schoolStatusMeta(status)).toMatchObject({ label, tone })
  })

  it('shows an unknown status as it is, and never reads inherited keys as a status', () => {
    expect(schoolStatusMeta('dibekukan')).toEqual({ label: 'dibekukan', tone: 'muted', description: '' })
    expect(schoolStatusMeta('toString').label).toBe('toString')
    expect(schoolStatusMeta(undefined).label).toBe('-')
  })
})

describe('missingDocuments', () => {
  const all = { id: 's', akta_pendirian_url: 'a', nib_url: 'b', sk_pendirian_url: 'c', siop_url: 'd' }

  it('lists the four PRD documents in order', () => {
    expect(LEGAL_DOCUMENTS.map(d => d.key)).toEqual(['akta_pendirian_url', 'nib_url', 'sk_pendirian_url', 'siop_url'])
  })

  it('is empty when all four are uploaded', () => {
    expect(missingDocuments(all)).toEqual([])
  })

  it('treats empty and whitespace keys as missing', () => {
    expect(missingDocuments({ ...all, nib_url: '', siop_url: '  ' }).map(d => d.key)).toEqual(['nib_url', 'siop_url'])
    expect(missingDocuments({ id: 's' })).toHaveLength(4)
    expect(missingDocuments(null)).toHaveLength(4)
  })
})

describe('identityProblems', () => {
  const ok = { id: 's', nama: 'SDN 1', npsn: '01234567', email: 'a@b.id', telepon: '0812', provinsi_id: '32', kabupaten_kota_id: '32.75' }

  it('is empty for a complete identity, keeping the leading zero of the NPSN', () => {
    expect(identityProblems(ok)).toEqual([])
  })

  it('flags a missing field and an NPSN that is not exactly 8 digits', () => {
    expect(identityProblems({ ...ok, email: ' ' })).toEqual(['Data identitas sekolah belum lengkap.'])
    for (const npsn of ['1234567', '123456789', '1234567a', ''])
      expect(identityProblems({ ...ok, npsn })).toEqual(['NPSN sekolah tidak valid.'])
    expect(identityProblems(null)).toHaveLength(2)
  })
})

describe('documentFileName', () => {
  it('is the last part of the storage key', () => {
    expect(documentFileName('s3://simas-bucket/sekolah/x/legalitas/09187364_nib.pdf')).toBe('09187364_nib.pdf')
    expect(documentFileName('nib.pdf')).toBe('nib.pdf')
    expect(documentFileName(undefined)).toBe('')
  })
})

describe('submittedAt', () => {
  const log = (status_baru: string, created_at: string): SchoolStateLog =>
    ({ id: created_at, sekolah_id: 's', status_lama: 'x', status_baru, created_at })

  it('is the newest change into menunggu_verifikasi, whatever the order', () => {
    expect(submittedAt([
      log('approved', '2026-12-15T07:19:45Z'),
      log('menunggu_verifikasi', '2026-12-14T07:12:47Z'),
      log('menunggu_verifikasi', '2026-12-10T01:00:00Z')
    ])).toBe('2026-12-14T07:12:47Z')
  })

  it('is null when the school never got to review', () => {
    expect(submittedAt([log('pengajuan', '2026-12-14T07:12:47Z')])).toBeNull()
    expect(submittedAt([])).toBeNull()
  })
})

describe('WIB formatting', () => {
  // 2026-12-14T07:12:47Z is 14:12 in Jakarta (UTC+7); 20:30Z crosses midnight into the next day
  it('converts to Asia/Jakarta and labels the time WIB', () => {
    expect(formatDateWib('2026-12-14T07:12:47.420184Z')).toBe('14 Desember 2026')
    expect(formatTimeWib('2026-12-14T07:12:47.420184Z')).toBe('14.12 WIB')
    expect(formatDateTimeWib('2026-10-01T20:30:00Z')).toBe('2 Oktober 2026, 03.30 WIB')
  })

  it('never makes up a time for a missing or broken value', () => {
    for (const bad of [undefined, null, '', 'bukan tanggal']) {
      expect(formatDateWib(bad)).toBe('-')
      expect(formatTimeWib(bad)).toBe('-')
      expect(formatDateTimeWib(bad)).toBe('-')
    }
  })
})

describe('initialsOf', () => {
  it.each([
    ['SDN Merdeka 01', 'SM'],
    ['bantargebang school', 'BS'],
    ['  Sekolah  ', 'S'],
    ['', '-'],
    [undefined, '-']
  ])('%s -> %s', (name, initials) => {
    expect(initialsOf(name)).toBe(initials)
  })
})

describe('pageWindow', () => {
  it.each([
    [1, 0, []],
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [1, 10, [1, 2, 3, 4, 5]],
    [5, 10, [3, 4, 5, 6, 7]],
    [10, 10, [6, 7, 8, 9, 10]],
    [99, 10, [6, 7, 8, 9, 10]],
    [0, 4, [1, 2, 3, 4]]
  ])('page %i of %i -> %j', (page, total, expected) => {
    expect(pageWindow(page, total)).toEqual(expected)
  })
})

describe('rangeText', () => {
  it('counts the rows actually shown', () => {
    expect(rangeText(1, 5, 5, 12)).toBe('Menampilkan 1–5 dari 12 sekolah')
    expect(rangeText(3, 5, 2, 12)).toBe('Menampilkan 11–12 dari 12 sekolah')
    expect(rangeText(1, 5, 0, 0)).toBe('Menampilkan 0 dari 0 sekolah')
  })
})
