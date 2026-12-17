/**
 * Buat Tautan page data (PRD 3.3, FR-AS-13 and FR-AS-16..19):
 * - header counts: "Telah Terdaftar" = every school the backend knows (#46 summary `total`);
 *   "Tautan Aktif" is SAMPLE DATA, the backend has no endpoint for invitation links yet;
 * - the tracking table: #5 with search (name or NPSN), status filter and 5 rows per page.
 *
 * The table keeps what it showed when a request fails (EC-AS-046), and only the newest request may
 * update it, so a slow answer for an old filter never replaces a newer one (EC-AS-030).
 */
import { normalizeError } from '~/api/core/errors'
import type { Sekolah, SchoolStatus } from '~/api/types/school'

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface TrackingFilters {
  search: string
  status: '' | SchoolStatus
}

/** PRD 3.3 step 6: five rows per page */
export const TRACKING_PAGE_SIZE = 5
/** #5 rejects a longer search */
export const TRACKING_SEARCH_MAX = 100

/** SAMPLE: the number the Figma shows. Replace when the backend has an endpoint for active links. */
const SAMPLE_ACTIVE_LINKS = 142

/** Header counts of the Buat Tautan page */
export const useTrackingSekolah = () => {
  const api = useApi()
  const registered = ref<number | null>(null)
  const summaryStatus = ref<LoadStatus>('idle')

  const loadSummary = async () => {
    summaryStatus.value = 'loading'
    try {
      const summary = await api.school.summary()
      registered.value = typeof summary?.total === 'number' ? summary.total : null
      summaryStatus.value = registered.value === null ? 'error' : 'ready'
    } catch {
      summaryStatus.value = 'error'
    }
  }

  return {
    activeLinks: SAMPLE_ACTIVE_LINKS,
    /** Only "Tautan Aktif" is sample data */
    isSample: true,
    registered,
    summaryStatus,
    loadSummary
  }
}

/** The Tracking & Verifikasi Akun Sekolah table */
export const useTrackingTable = () => {
  const api = useApi()
  const searchInput = ref('')
  const { term, tooShort, flush } = useSearchTerm(searchInput)
  const statusFilter = ref<'' | SchoolStatus>('')

  const rows = ref<Sekolah[]>([])
  const page = ref(1)
  const total = ref(0)
  const totalPages = ref(0)
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)
  /** The filters the rows on screen belong to (the empty-state text depends on them) */
  const shownFilters = ref<TrackingFilters>({ search: '', status: '' })

  let latest = 0
  let lastTarget = 1
  let loadedOnce = false
  let controller: AbortController | null = null

  /** Loads `target` page with the current filters. Rows, page and totals change only when it succeeds. */
  const load = async (target: number) => {
    const id = ++latest
    lastTarget = target
    controller?.abort()
    controller = new AbortController()
    const filters: TrackingFilters = { search: term.value, status: statusFilter.value }
    status.value = 'loading'
    error.value = null
    try {
      const res = await api.school.list(
        { search: filters.search, status: filters.status, page: target, limit: TRACKING_PAGE_SIZE },
        controller.signal
      )
      if (id !== latest) return
      rows.value = Array.isArray(res?.data) ? res.data : []
      total.value = typeof res?.total === 'number' ? res.total : 0
      totalPages.value = typeof res?.total_pages === 'number' ? res.total_pages : 0
      page.value = typeof res?.page === 'number' ? res.page : target
      shownFilters.value = filters
      loadedOnce = true
      status.value = 'ready'
    } catch (e) {
      if (id !== latest) return
      const err = normalizeError(e)
      if (err.kind === 'aborted') return
      // A 401 has already ended the session and gone to the login page (plugins/api.ts)
      error.value = err.kind === 'network' || err.kind === 'timeout'
        ? 'Koneksi internet terputus. Periksa koneksi Anda dan coba lagi.'
        : loadedOnce && target !== page.value
          ? 'Gagal memuat halaman. Silakan coba lagi.'
          : 'Gagal memuat data pendaftaran sekolah.'
      status.value = 'error'
    }
  }

  // A new search or status filter always starts at page 1
  watch([term, statusFilter], () => { void load(1) })

  const goTo = (target: number) => {
    if (target < 1 || target > totalPages.value || target === page.value || status.value === 'loading') return
    void load(target)
  }

  const retry = () => load(lastTarget)

  const resetFilters = () => {
    searchInput.value = ''
    statusFilter.value = ''
    flush()
  }

  onScopeDispose(() => controller?.abort())

  return {
    searchInput,
    tooShort,
    flush,
    statusFilter,
    rows,
    page,
    total,
    totalPages,
    status,
    error,
    shownFilters,
    goTo,
    load,
    retry,
    resetFilters
  }
}
