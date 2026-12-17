<script setup lang="ts">
/**
 * SchoolTracking - "Tracking & Verifikasi Akun Sekolah" (Figma 2315:13790, PRD 3.3 steps 6-7, FR-AS-16..19).
 * Search (name or NPSN), status filter, 5 rows per page, and an eye button to the school's Proses Pendaftaran.
 * Decisions are never made here, only on the detail page (PRD 3.3 note).
 *
 * The Figma columns "Tahapan Terakhir" and "Progres" show "-": the backend has no stage/progress data yet,
 * and the PRD forbids showing an invented one (EC-AS-048). Fill them when #5 returns the stage.
 */
import { TRACKING_PAGE_SIZE, TRACKING_SEARCH_MAX, useTrackingTable } from '~/composables/useTrackingSekolah'

const t = useTrackingTable()
const { searchInput, statusFilter, rows, page, total, totalPages, status, error, shownFilters, tooShort } = t

const pages = computed(() => pageWindow(page.value, totalPages.value))
const loading = computed(() => status.value === 'loading')
const hasRows = computed(() => rows.value.length > 0)

/** PRD EC-AS-043 / 044 / 045 */
const emptyText = computed(() => {
  if (shownFilters.value.search) return 'Sekolah tidak ditemukan. Coba kata kunci atau filter lain.'
  if (shownFilters.value.status) return 'Tidak ada sekolah dengan status tersebut.'
  return 'Belum ada sekolah yang melakukan pendaftaran.'
})
const filtered = computed(() => Boolean(shownFilters.value.search || shownFilters.value.status))

onMounted(() => { void t.load(1) })
</script>

<template>
  <section id="tracking" class="card tracking" aria-labelledby="tracking-title">
    <header class="tracking__head">
      <h3 id="tracking-title" class="tracking__title">Tracking &amp; Verifikasi Akun Sekolah</h3>
      <p class="tracking__desc">Daftar semua sekolah, progres pendaftaran, kelengkapan berkas, dan keputusan verifikasi akun.</p>
    </header>

    <div class="toolbar">
      <div class="search">
        <span class="search__icon" aria-hidden="true"></span>
        <input
          v-model="searchInput"
          class="search__input"
          type="search"
          :maxlength="TRACKING_SEARCH_MAX"
          placeholder="Cari nama sekolah atau NPSN..."
          aria-label="Cari nama sekolah atau NPSN"
          aria-describedby="tracking-search-hint"
          @keydown.enter.prevent="t.flush()"
        />
      </div>
      <label class="filter">
        <span class="filter__icon" aria-hidden="true"></span>
        <span class="sr-only">Status Verifikasi</span>
        <select v-model="statusFilter" class="filter__select">
          <option v-for="option in STATUS_FILTER_OPTIONS" :key="option.value" :value="option.value">
            {{ option.value ? option.label : 'Status Verifikasi' }}
          </option>
        </select>
      </label>
    </div>
    <p id="tracking-search-hint" class="hint" :class="{ 'sr-only': !tooShort }">Ketik minimal 3 huruf atau angka.</p>

    <!-- A failed refresh keeps the rows that were there (EC-AS-046) -->
    <div v-if="error" class="alert" role="alert">
      <span>{{ error }}</span>
      <button type="button" class="alert__retry" @click="t.retry()">Coba Lagi</button>
    </div>

    <div class="table-box">
      <div class="table-scroll" :aria-busy="loading">
        <table class="table">
          <thead>
            <tr>
              <th scope="col" class="col-name">Nama Sekolah</th>
              <th scope="col" class="col-stage">Tahapan Terakhir</th>
              <th scope="col" class="col-progress">Progres</th>
              <th scope="col" class="col-status">Status Verifikasi</th>
              <th scope="col" class="col-action">Aksi</th>
            </tr>
          </thead>
          <tbody :class="{ 'is-stale': loading && hasRows }">
            <tr v-for="school in rows" :key="school.id">
              <td class="col-name">
                <span class="school__name">{{ school.nama || '-' }}</span>
                <span class="school__npsn">NPSN: {{ school.npsn || '-' }}</span>
              </td>
              <!-- No stage data from the backend yet (EC-AS-048) -->
              <td class="col-stage">-</td>
              <td class="col-progress table__muted">-</td>
              <td class="col-status"><DashboardSchoolStatusBadge :status="school.status" /></td>
              <td class="col-action">
                <NuxtLink
                  :to="`/super-admin/sekolah/${encodeURIComponent(school.id)}`"
                  class="view"
                  :aria-label="`Lihat proses pendaftaran ${school.nama || 'sekolah'}`"
                  :title="`Lihat proses pendaftaran ${school.nama || 'sekolah'}`"
                >
                  <span class="view__icon" aria-hidden="true"></span>
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="!hasRows">
              <td colspan="5" class="table__state">
                <template v-if="loading || status === 'idle'">Memuat data sekolah...</template>
                <template v-else-if="status === 'error'">Data pendaftaran sekolah belum dapat ditampilkan.</template>
                <template v-else>
                  {{ emptyText }}
                  <button v-if="filtered" type="button" class="link-btn" @click="t.resetFilters()">Reset filter</button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="pager">
        <p class="pager__info" aria-live="polite">
          {{ status === 'ready' || hasRows ? rangeText(page, TRACKING_PAGE_SIZE, rows.length, total) : '' }}
        </p>
        <nav v-if="totalPages > 0" class="pager__nav" aria-label="Halaman tabel sekolah">
          <button
            type="button"
            class="pager__btn"
            :disabled="page <= 1 || loading"
            aria-label="Halaman sebelumnya"
            @click="t.goTo(page - 1)"
          >
            <span class="pager__chevron pager__chevron--prev" aria-hidden="true"></span>
          </button>
          <button
            v-for="n in pages"
            :key="n"
            type="button"
            class="pager__btn"
            :class="{ 'is-current': n === page }"
            :aria-current="n === page ? 'page' : undefined"
            :aria-label="`Halaman ${n}`"
            :disabled="loading"
            @click="t.goTo(n)"
          >
            {{ n }}
          </button>
          <button
            type="button"
            class="pager__btn"
            :disabled="page >= totalPages || loading"
            aria-label="Halaman berikutnya"
            @click="t.goTo(page + 1)"
          >
            <span class="pager__chevron pager__chevron--next" aria-hidden="true"></span>
          </button>
        </nav>
      </footer>
    </div>
  </section>
</template>

<style scoped>
/* Figma 2315:13790 */
.card {
  padding: var(--space-8) var(--space-6) var(--space-6);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
}

.tracking {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.tracking__head {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border-field);
}

.tracking__title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  line-height: 1.75rem;
  color: var(--color-heading);
}

.tracking__desc {
  font-size: var(--text-sm);
  line-height: 1.25rem;
  color: var(--color-text);
}

/* ---------- Toolbar ---------- */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.search {
  position: relative;
  flex: 1 1 280px;
  min-width: 0;
}

.search__icon,
.filter__icon,
.view__icon,
.pager__chevron {
  display: block;
  flex: none;
  background-color: currentColor;
  mask: var(--icon) center / contain no-repeat;
}

.search__icon {
  --icon: url('~/assets/icons/search-sm.svg');
  position: absolute;
  top: 50%;
  left: var(--space-3);
  width: 14px;
  height: 14px;
  color: var(--color-text-light);
  transform: translateY(-50%);
  pointer-events: none;
}

.search__input {
  width: 100%;
  height: 36px;
  padding: 0 var(--space-3) 0 34px; /* 12px + 14px icon + 8px gap */
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-table-head);
  font-family: var(--font-family);
  font-size: var(--text-sm);
  line-height: 1.25rem;
  color: var(--color-heading);
}

.search__input::placeholder {
  color: var(--color-text-light);
}

.search__input:focus-visible,
.filter__select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 1px;
}

.filter {
  position: relative;
  display: flex;
  align-items: center;
}

.filter__icon {
  --icon: url('~/assets/icons/funnel.svg');
  position: absolute;
  left: var(--space-3);
  width: 16px;
  height: 16px;
  color: var(--color-text);
  pointer-events: none;
}

.filter__select {
  height: 36px;
  padding: 0 var(--space-3) 0 34px; /* 12px + 16px icon + 6px gap */
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-table-head);
  font-family: var(--font-family);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  line-height: 1rem;
  color: var(--color-text);
  cursor: pointer;
  appearance: none; /* Figma: funnel + label only, no arrow */
}

.hint {
  margin-top: calc(var(--space-3) * -1);
  font-size: var(--text-xs);
  color: var(--color-text);
}

.alert {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-error-bg);
  font-size: var(--text-sm);
  color: var(--color-error-strong);
}

.alert__retry,
.link-btn {
  padding: 0;
  border: 0;
  background: none;
  font-family: var(--font-family);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  text-decoration: underline;
  cursor: pointer;
}

.link-btn {
  margin-left: var(--space-2);
}

/* ---------- Table (pager sits inside the same border) ---------- */
.table-box {
  overflow: hidden;
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-md);
}

.table-scroll {
  overflow-x: auto;
}

.table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
  font-size: var(--text-xs);
  line-height: 1rem;
  color: var(--color-heading);
}

.table th {
  padding: var(--space-3);
  background: var(--color-table-head);
  font-weight: var(--font-medium);
  text-align: left;
  color: var(--color-text);
}

.table td {
  padding: var(--space-3);
  vertical-align: middle;
}

.table tbody tr + tr td {
  border-top: 1px solid var(--color-border-field);
}

/* Figma columns: 220 / 150 / 100 / 110 / 120, 40px row inset */
.table .col-name {
  width: 220px;
  padding-left: var(--space-10);
}

.col-stage {
  width: 150px;
}

.col-progress {
  width: 100px;
}

.table .col-status {
  width: 110px;
  text-align: center;
}

.table .col-action {
  width: 120px;
  padding-right: var(--space-10);
  text-align: right;
}

.table__muted {
  color: var(--color-text);
}

.table__state {
  padding: var(--space-8) var(--space-4);
  text-align: center;
  color: var(--color-text);
}

.is-stale {
  opacity: 0.55;
}

.school__name {
  display: block;
  font-size: var(--text-sm);
  line-height: 1.25rem;
  color: var(--color-heading);
}

.school__npsn {
  display: block;
  margin-top: 2px;
  color: var(--color-text);
}

.view {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-md);
  background: var(--color-bg-card);
  color: var(--color-primary);
  vertical-align: middle;
  transition: background-color 0.15s ease;
}

.view:hover {
  background: var(--color-primary-soft);
}

.view:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.view__icon {
  --icon: url('~/assets/icons/eye-md.svg');
  width: 16px;
  height: 16px;
}

/* ---------- Pager ---------- */
.pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  min-height: 57px;
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--color-border-field);
}

.pager__info {
  font-size: var(--text-sm);
  line-height: 1.25rem;
  color: var(--color-text);
}

.pager__nav {
  display: flex;
  gap: var(--space-2);
}

.pager__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 var(--space-2);
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-md);
  background: var(--color-bg-card);
  font-family: var(--font-family);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  line-height: 1.25rem;
  color: var(--color-heading);
  cursor: pointer;
}

.pager__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pager__btn.is-current {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-text-white);
}

.pager__btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.pager__chevron {
  width: 16px;
  height: 16px;
}

.pager__chevron--prev {
  --icon: url('~/assets/icons/chevron-left.svg');
}

.pager__chevron--next {
  --icon: url('~/assets/icons/chevron-right.svg');
}

@media (max-width: 640px) {
  .card {
    padding: var(--space-6) var(--space-4) var(--space-4);
  }
}
</style>
