import { describe, expect, it } from 'vitest'
import { toFormData, UPLOAD_LIMITS, validateFile } from '~/api/core/multipart'

const pdfRule = { field: 'akta_pendirian', ...UPLOAD_LIMITS.pdf, mimeTypes: [...UPLOAD_LIMITS.pdf.mimeTypes], extensions: [...UPLOAD_LIMITS.pdf.extensions] }
const imgRule = { field: 'logo', ...UPLOAD_LIMITS.image, mimeTypes: [...UPLOAD_LIMITS.image.mimeTypes], extensions: [...UPLOAD_LIMITS.image.extensions] }
const MB = 1024 * 1024

describe('validateFile', () => {
  it('accepts a PDF up to 3 MB', () => {
    expect(validateFile({ name: 'akta.pdf', type: 'application/pdf', size: 3 * MB }, pdfRule)).toBeNull()
  })

  it('rejects a PDF over 3 MB', () => {
    expect(validateFile({ name: 'akta.pdf', type: 'application/pdf', size: 3 * MB + 1 }, pdfRule)).toBe('Ukuran file maksimal 3 MB')
  })

  it('accepts JPG and PNG up to 2 MB, rejects larger', () => {
    expect(validateFile({ name: 'a.PNG', type: 'image/png', size: 2 * MB }, imgRule)).toBeNull()
    expect(validateFile({ name: 'a.jpg', type: 'image/jpeg', size: 1 }, imgRule)).toBeNull()
    expect(validateFile({ name: 'a.jpg', type: 'image/jpeg', size: 2 * MB + 1 }, imgRule)).toBe('Ukuran file maksimal 2 MB')
  })

  it.each([
    ['wrong MIME type', { name: 'a.pdf', type: 'image/png', size: 1 }],
    ['wrong extension', { name: 'a.exe', type: 'application/pdf', size: 1 }],
    ['no extension', { name: 'akta', type: 'application/pdf', size: 1 }]
  ])('rejects %s', (_label, file) => {
    expect(validateFile(file, pdfRule)).toMatch(/Format file tidak didukung/)
  })
})

describe('toFormData', () => {
  it('uses exact field names, sends numbers as strings and skips undefined', () => {
    const file = new File(['x'], 'logo.png', { type: 'image/png' })
    const form = toFormData({ nama: 'SD 1', jumlah_siswa: 120, latitude: -6.2, logo: file, kosong: undefined })

    expect(form.get('nama')).toBe('SD 1')
    expect(form.get('jumlah_siswa')).toBe('120')
    expect(form.get('latitude')).toBe('-6.2')
    expect((form.get('logo') as File).name).toBe('logo.png')
    expect(form.has('kosong')).toBe(false)
  })
})
