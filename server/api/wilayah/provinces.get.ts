/**
 * Proxy for https://wilayah.id/api/provinces.json.
 * The browser cannot call it directly (the site sends no CORS headers), and the CSP only allows 'self'.
 * Province names rarely change, so the answer is cached for a day.
 */
const SOURCE = 'https://wilayah.id/api/provinces.json'

interface WilayahProvinces {
  data: Array<{ code: string, name: string }>
}

export default defineCachedEventHandler(async () => {
  let body: WilayahProvinces
  try {
    // 2 x 5 s stays under the client's 15 s timeout (app/api/services/wilayah.service.ts)
    body = await $fetch<WilayahProvinces>(SOURCE, { timeout: 5_000, retry: 1 })
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Daftar provinsi tidak dapat diambil dari wilayah.id' })
  }

  if (!Array.isArray(body?.data)) {
    throw createError({ statusCode: 502, statusMessage: 'Format respons wilayah.id tidak dikenali' })
  }
  // Pass on only the fields we use, never the upstream body as-is
  return { data: body.data.map(p => ({ code: p?.code, name: p?.name })) }
}, { maxAge: 60 * 60 * 24, swr: true, getKey: () => 'wilayah-provinces' })
