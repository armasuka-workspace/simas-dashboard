/**
 * Generic multipart helpers (architecture Part 10).
 *
 * Only the building blocks live here. The school-data DTO and its file rules wait for contract
 * gaps G8 (final name of the SK file field), G9 (200 vs 201) and G17 (date format).
 */

export interface UploadRule {
  field: string
  mimeTypes: string[]
  extensions: string[]
  maxBytes: number
}

const MB = 1024 * 1024

/** Limits from the contract (#23). Rules per field are assembled with the school-data form, not here. */
export const UPLOAD_LIMITS = {
  pdf: { mimeTypes: ['application/pdf'], extensions: ['pdf'], maxBytes: 3 * MB },
  image: { mimeTypes: ['image/jpeg', 'image/png'], extensions: ['jpg', 'jpeg', 'png'], maxBytes: 2 * MB }
} as const

const extensionOf = (name: string) => name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''

/** Returns a message for the UI, or `null` when the file is acceptable. The backend stays authoritative. */
export function validateFile(file: { name: string, type: string, size: number }, rule: UploadRule): string | null {
  if (!rule.mimeTypes.includes(file.type) || !rule.extensions.includes(extensionOf(file.name))) {
    return `Format file tidak didukung (${rule.extensions.join(', ').toUpperCase()})`
  }
  if (file.size > rule.maxBytes) {
    return `Ukuran file maksimal ${rule.maxBytes / MB} MB`
  }
  return null
}

/** Builds FormData with exact field names. Numbers are sent as strings, `undefined` fields are skipped. */
export function toFormData(fields: Record<string, string | number | Blob | undefined>): FormData {
  const form = new FormData()
  for (const [name, value] of Object.entries(fields)) {
    if (value === undefined) continue
    form.append(name, typeof value === 'number' ? String(value) : value)
  }
  return form
}
