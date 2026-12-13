import { beforeEach, describe, expect, it } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useWilayah } from '~/composables/useWilayah'
import { httpError, installFetch } from './utils/mockBackend'

mockNuxtImport('$fetch', async () => (await import('./utils/mockBackend')).fetchProxy)

const provinces = [{ code: '32', name: 'Jawa Barat' }, { code: '33', name: 'Jawa Tengah' }]

beforeEach(() => {
  // useState is shared for the whole app instance, so start every test from scratch
  useState('simas:wilayah-status').value = 'idle'
  useState('simas:wilayah-provinces').value = []
})

describe('useWilayah', () => {
  it('loads the provinces from the proxy route', async () => {
    const { calls } = installFetch(() => ({ data: { data: provinces } }))
    const wilayah = useWilayah()
    await wilayah.load()

    expect(calls).toHaveLength(1)
    expect(calls[0]!.url).toBe('/api/wilayah/provinces')
    expect(wilayah.status.value).toBe('ready')
    expect(wilayah.provinces.value).toEqual(provinces)
  })

  it('fetches once per session', async () => {
    const { calls } = installFetch(() => ({ data: { data: provinces } }))
    await useWilayah().load()
    await useWilayah().load()

    expect(calls).toHaveLength(1)
  })

  it('reports an error, then recovers on retry', async () => {
    installFetch(() => { throw httpError(502) })
    const wilayah = useWilayah()
    await wilayah.load()
    expect(wilayah.status.value).toBe('error')

    installFetch(() => ({ data: { data: provinces } }))
    await wilayah.load()
    expect(wilayah.status.value).toBe('ready')
  })

  it('treats an empty list as an error (the filter would be useless)', async () => {
    installFetch(() => ({ data: { data: [] } }))
    const wilayah = useWilayah()
    await wilayah.load()

    expect(wilayah.status.value).toBe('error')
  })

  it('nameOf gives the name for a code, null for an unknown one', async () => {
    installFetch(() => ({ data: { data: provinces } }))
    const wilayah = useWilayah()
    await wilayah.load()

    expect(wilayah.nameOf('33')).toBe('Jawa Tengah')
    expect(wilayah.nameOf('99')).toBeNull()
  })
})
