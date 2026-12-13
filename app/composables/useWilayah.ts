/**
 * Province list from wilayah.id (via our own proxy). Shared across components, fetched once per session.
 */
import type { WilayahProvince } from '~/api/types/wilayah'

export type WilayahStatus = 'idle' | 'loading' | 'ready' | 'error'

export const useWilayah = () => {
  const api = useApi()
  const provinces = useState<WilayahProvince[]>('simas:wilayah-provinces', () => [])
  const status = useState<WilayahStatus>('simas:wilayah-status', () => 'idle')

  /** `null` when the list is not loaded or the code is unknown */
  const nameOf = (code: string): string | null =>
    provinces.value.find(p => p.code === code)?.name ?? null

  /** Loads once; call again after an error to retry. */
  const load = async () => {
    if (status.value === 'loading' || status.value === 'ready') return
    status.value = 'loading'
    try {
      const list = await api.wilayah.listProvinces()
      provinces.value = list
      status.value = list.length > 0 ? 'ready' : 'error'
    } catch {
      status.value = 'error'
    }
  }

  return { provinces, status, nameOf, load }
}
