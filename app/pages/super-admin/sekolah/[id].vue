<script setup lang="ts">
/**
 * Super Admin - Proses Pendaftaran (Figma 2315:11672, PRD 3.4, FR-AS-20..29, FR-07).
 * Opened from the tracking table's eye button. Logic lives in useVerifikasiSekolah.
 *
 * Differences from the Figma, on purpose:
 * - no "Tahap Saat Ini" / "Progres" cards and no 5-step timeline: the backend has no stage data yet
 *   (EC-AS-048: never show an invented progress). The status history from the backend is shown instead;
 * - no file sizes on the documents (the backend does not return them);
 * - "Catatan" is required for every decision: the PRD only asks it for Tolak/Perlu Revisi (FR-AS-26), but #9 requires `catatan`;
 * - a third decision, "Perlu Revisi" (PRD FR-07, backend `needs_revision`), next to Tolak and Terima.
 */
import type { VerifyDecision } from '~/api/types/school'
import { DECISION_LABELS, useVerifikasiSekolah } from '~/composables/useVerifikasiSekolah'
import type { LegalDocumentKey } from '~/utils/sekolah'

definePageMeta({ layout: 'dashboard', title: 'Proses Pendaftaran' })

const route = useRoute()
const schoolId = () => String(route.params.id ?? '')
const v = useVerifikasiSekolah(schoolId)
const { school, logs, status, loadError, location, missing, identityIssues, submitted, canDecide, docError, openingDoc, note, noteError, submitting, decisionError, decisionDone, stale } = v

useHead({ title: () => (school.value?.nama ? `${school.value.nama} - Proses Pendaftaran` : 'Proses Pendaftaran') })

onMounted(() => { void v.load() })
watch(() => route.params.id, () => { void v.reload() })

const statusMeta = computed(() => schoolStatusMeta(school.value?.status))
const uploaded = (key: LegalDocumentKey) => Boolean(school.value?.[key]?.trim())

// ---------- Decision + confirmation ----------
const pending = ref<VerifyDecision | null>(null)
const noteId = useId()

const CONFIRM_TEXT: Readonly<Record<VerifyDecision, { title: string, body: string }>> = {
  approved: { title: 'Terima pengajuan?', body: 'Status sekolah menjadi Terverifikasi.' },
  needs_revision: { title: 'Minta revisi?', body: 'Pengajuan dikembalikan ke sekolah untuk diperbaiki sesuai catatan Anda.' },
  rejected: { title: 'Tolak pengajuan?', body: 'Status sekolah menjadi Ditolak dan catatan Anda disimpan sebagai alasannya.' }
}

const ask = (decision: VerifyDecision) => {
  decisionDone.value = null
  const reason = v.checkDecision(decision)
  if (reason) {
    // A note problem shows under the field; anything else under the buttons
    if (!noteError.value) decisionError.value = reason
    else document.getElementById(noteId)?.focus()
    return
  }
  pending.value = decision
}

const clearNoteError = () => { noteError.value = null }

const confirm = async () => {
  if (!pending.value) return
  await v.decide(pending.value)
  pending.value = null
}
</script>

<template>
  <div class="page">
    <NuxtLink to="/super-admin/pendaftaran" class="back">&larr; Kembali ke daftar sekolah</NuxtLink>

    <!-- Loading / failed / not found (EC-AS-047, EC-AS-049) -->
    <section v-if="!school" class="card state" :aria-busy="status === 'loading'">
      <p v-if="status === 'loading'">Memuat detail pendaftaran sekolah...</p>
      <template v-else>
        <p role="alert">{{ loadError }}</p>
        <div class="state__actions">
          <UiButton v-if="status === 'error'" variant="primary" @click="v.reload()">Coba Lagi</UiButton>
          <NuxtLink to="/super-admin/pendaftaran" class="state__link">Kembali ke daftar sekolah</NuxtLink>
        </div>
      </template>
    </section>

    <template v-else>
      <!-- A refresh after a decision failed: keep the page, offer a retry -->
      <div v-if="status === 'error'" class="alert" role="alert">
        <span>{{ loadError }}</span>
        <button type="button" class="link-btn" @click="v.reload()">Muat ulang</button>
      </div>

      <!-- 1. Identitas sekolah (FR-AS-20) -->
      <section class="card identity" aria-labelledby="school-name">
        <div class="identity__top">
          <div class="identity__avatar" aria-hidden="true">{{ initialsOf(school.nama) }}</div>
          <div class="identity__main">
            <h2 id="school-name" class="identity__name">{{ school.nama || '-' }}</h2>
            <dl class="identity__facts">
              <div><dt class="sr-only">NPSN</dt><dd>NPSN {{ school.npsn || '-' }}</dd></div>
              <div><dt class="sr-only">Kota/Provinsi</dt><dd>{{ location }}</dd></div>
              <div class="identity__contact">
                <div><dt class="sr-only">Email</dt><dd>{{ school.email || '-' }}</dd></div>
                <div><dt class="sr-only">Telepon</dt><dd>{{ school.telepon || '-' }}</dd></div>
              </div>
            </dl>
          </div>
          <div class="identity__side">
            <DashboardSchoolStatusBadge :status="school.status" />
            <p class="identity__updated">Diperbarui {{ formatDateTimeWib(school.updated_at) }}</p>
          </div>
        </div>

        <dl class="facts">
          <div class="fact">
            <dt class="fact__label">STATUS VERIFIKASI</dt>
            <dd class="fact__value">{{ statusMeta.label }}</dd>
            <dd class="fact__hint">{{ statusMeta.description || '-' }}</dd>
          </div>
          <div class="fact">
            <dt class="fact__label">KODE TRACKING</dt>
            <dd class="fact__value">{{ school.tracking_code || '-' }}</dd>
            <dd class="fact__hint">Dibuat {{ formatDateWib(school.created_at) }}</dd>
          </div>
          <div class="fact">
            <dt class="fact__label">TANGGAL PENGAJUAN</dt>
            <dd class="fact__value">{{ formatDateWib(submitted) }}</dd>
            <dd class="fact__hint">{{ submitted ? formatTimeWib(submitted) : 'Belum diajukan untuk diverifikasi' }}</dd>
          </div>
        </dl>
      </section>

      <!-- 2. Riwayat status + kelengkapan berkas (FR-AS-23, FR-AS-24) -->
      <section class="card review" aria-labelledby="review-title">
        <header class="section-head">
          <div>
            <h3 id="review-title" class="section-head__title">Riwayat Status &amp; Kelengkapan Berkas</h3>
            <p class="section-head__desc">Tinjau riwayat pengajuan dan pastikan dokumen sekolah valid sebelum mengambil keputusan.</p>
          </div>
          <span class="count" :class="{ 'count--warn': missing.length }">
            {{ LEGAL_DOCUMENTS.length - missing.length }}/{{ LEGAL_DOCUMENTS.length }} berkas
          </span>
        </header>

        <div class="review__grid">
          <div>
            <h4 class="sub-title">Riwayat Status</h4>
            <ol v-if="logs.length" class="history">
              <li v-for="log in logs" :key="log.id" class="history__item">
                <p class="history__change">
                  <DashboardSchoolStatusBadge :status="log.status_lama" />
                  <span aria-hidden="true">&rarr;</span>
                  <span class="sr-only">menjadi</span>
                  <DashboardSchoolStatusBadge :status="log.status_baru" />
                </p>
                <p v-if="log.catatan" class="history__note">{{ log.catatan }}</p>
                <p class="history__meta">
                  {{ formatDateTimeWib(log.created_at) }} &middot; {{ log.diproses_oleh ? 'oleh Admin SIMAS' : 'oleh sistem/sekolah' }}
                </p>
              </li>
            </ol>
            <p v-else class="muted">Belum ada riwayat status.</p>
          </div>

          <div>
            <h4 class="sub-title">Kelengkapan Berkas</h4>
            <ul class="docs">
              <li v-for="doc in LEGAL_DOCUMENTS" :key="doc.key" class="doc">
                <span class="doc__icon" aria-hidden="true"></span>
                <div class="doc__text">
                  <span class="doc__name">{{ doc.label }}</span>
                  <span class="doc__state" :class="{ 'doc__state--missing': !uploaded(doc.key) }">
                    {{ uploaded(doc.key) ? documentFileName(school[doc.key]) || 'Tersedia' : 'Belum diunggah' }}
                  </span>
                </div>
                <button
                  type="button"
                  class="doc__view"
                  :disabled="!uploaded(doc.key) || openingDoc !== null"
                  :aria-label="`Lihat dokumen ${doc.label}`"
                  :title="uploaded(doc.key) ? `Lihat ${doc.label}` : doc.missing"
                  :aria-busy="openingDoc === doc.key"
                  @click="v.openDocument(doc.key)"
                >
                  <span class="doc__eye" aria-hidden="true"></span>
                </button>
              </li>
            </ul>
            <p v-if="docError" class="field-error" role="alert">{{ docError }}</p>
          </div>
        </div>
      </section>

      <!-- 3. Verifikasi akun (FR-AS-25..27, FR-07) -->
      <section class="card decision" aria-labelledby="decision-title">
        <header class="section-head">
          <div>
            <h3 id="decision-title" class="section-head__title">Verifikasi Akun</h3>
            <p class="section-head__desc">Keputusan hanya dilakukan dari layar detail setelah pemeriksaan riwayat dan seluruh berkas.</p>
          </div>
          <DashboardSchoolStatusBadge :status="school.status" />
        </header>

        <p v-if="decisionDone" class="notice notice--success" role="status">{{ decisionDone }}</p>

        <template v-if="canDecide">
          <div v-if="missing.length || identityIssues.length" class="notice notice--warning" role="note">
            <p>Pengajuan belum dapat disetujui:</p>
            <ul class="notice__list">
              <li v-for="problem in identityIssues" :key="problem">{{ problem }}</li>
              <li v-for="doc in missing" :key="doc.key">{{ doc.missing }}</li>
            </ul>
          </div>

          <div class="note">
            <div class="note__head">
              <label :for="noteId" class="note__label">Catatan</label>
              <span class="note__req">Wajib</span>
            </div>
            <textarea
              :id="noteId"
              v-model="note"
              class="note__input"
              :class="{ 'note__input--error': noteError }"
              rows="3"
              :placeholder="`Tulis catatan verifikasi atau alasan penolakan untuk ${school.nama || 'sekolah ini'}...`"
              :aria-invalid="Boolean(noteError)"
              :aria-describedby="noteError ? `${noteId}-error` : undefined"
              :disabled="submitting"
              @input="clearNoteError"
            ></textarea>
            <p v-if="noteError" :id="`${noteId}-error`" class="field-error">{{ noteError }}</p>
          </div>

          <div v-if="decisionError" class="notice notice--error" role="alert">
            <span>{{ decisionError }}</span>
            <button v-if="stale" type="button" class="link-btn" @click="v.reload()">Muat ulang</button>
          </div>

          <div class="decision__actions">
            <button type="button" class="act act--reject" :disabled="submitting || stale" @click="ask('rejected')">
              {{ DECISION_LABELS.rejected }}
            </button>
            <button type="button" class="act act--revise" :disabled="submitting || stale" @click="ask('needs_revision')">
              {{ DECISION_LABELS.needs_revision }}
            </button>
            <button
              type="button"
              class="act act--approve"
              :disabled="submitting || stale || missing.length > 0 || identityIssues.length > 0"
              :title="missing.length || identityIssues.length ? 'Pengajuan belum memenuhi syarat untuk disetujui' : undefined"
              @click="ask('approved')"
            >
              {{ DECISION_LABELS.approved }}
            </button>
          </div>
        </template>

        <p v-else class="muted">
          <template v-if="school.status === 'approved' || school.status === 'rejected'">Pengajuan sekolah ini sudah diverifikasi.</template>
          Keputusan hanya dapat diambil saat pengajuan berstatus Menunggu. Status saat ini: {{ statusMeta.label }}.
        </p>
      </section>

      <DashboardConfirmDialog
        :open="pending !== null"
        :title="pending ? CONFIRM_TEXT[pending].title : ''"
        :confirm-label="pending ? `Ya, ${DECISION_LABELS[pending]}` : ''"
        :tone="pending === 'rejected' ? 'danger' : 'primary'"
        :loading="submitting"
        @on-close="pending = null"
        @on-confirm="confirm"
      >
        <p v-if="pending">{{ CONFIRM_TEXT[pending].body }}</p>
        <p class="confirm-school">{{ school.nama }} (NPSN {{ school.npsn || '-' }})</p>
      </DashboardConfirmDialog>
    </template>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.card {
  padding: var(--space-6);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
}

.back {
  align-self: flex-start;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  text-decoration: none;
}

.back:hover {
  text-decoration: underline;
}

.back:focus-visible,
.link-btn:focus-visible,
.state__link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.state {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  font-size: var(--text-sm);
  color: var(--color-text);
}

.state__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
}

.state__link {
  font-weight: var(--font-semibold);
  color: var(--color-primary);
}

.alert,
.notice--error {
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

.muted {
  font-size: var(--text-sm);
  color: var(--color-text);
}

/* ---------- 1. Identitas ---------- */
.identity {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.identity__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-4);
  padding-bottom: var(--space-5);
  border-bottom: 1px solid var(--color-border-field);
}

.identity__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-top: var(--space-4);
  border-radius: var(--radius-full);
  background: var(--color-primary);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-text-white);
}

.identity__main {
  flex: 1 1 280px;
  min-width: 0;
}

.identity__name {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  line-height: 2.25rem;
  overflow-wrap: anywhere;
  color: var(--color-heading);
}

.identity__facts {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  color: var(--color-text);
}

.identity__contact {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  overflow-wrap: anywhere;
}

.identity__side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-2);
  margin-left: auto;
}

.identity__updated {
  font-size: var(--text-xs);
  color: var(--color-text);
}

.facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-3);
}

.fact {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-tablist-bg);
}

.fact__label {
  font-size: var(--text-xs);
  color: var(--color-text);
}

.fact__value {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  overflow-wrap: anywhere;
  color: var(--color-heading);
}

.fact__hint {
  font-size: var(--text-xs);
  color: var(--color-text);
}

/* ---------- Shared section head ---------- */
.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border-field);
}

.section-head__title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  line-height: 1.75rem;
  color: var(--color-heading);
}

.section-head__desc {
  font-size: var(--text-sm);
  line-height: 1.25rem;
  color: var(--color-text);
}

.count {
  padding: 2px var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-success-bg);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  white-space: nowrap;
  color: var(--color-success-text);
}

.count--warn {
  background: var(--color-warning-bg);
  color: var(--color-warning-text);
}

.sub-title {
  margin-bottom: var(--space-3);
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-heading);
}

/* ---------- 2. Review ---------- */
.review {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.review__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-6);
}

.history {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 0;
  list-style: none;
}

.history__item {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding-left: var(--space-3);
  border-left: 2px solid var(--color-primary-soft);
}

.history__change {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-text);
}

.history__note {
  font-size: var(--text-sm);
  overflow-wrap: anywhere;
  color: var(--color-heading);
}

.history__meta {
  font-size: var(--text-xs);
  color: var(--color-text);
}

.docs {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

.doc {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-md);
}

.doc__icon,
.doc__eye {
  display: block;
  background-color: currentColor;
  mask: var(--icon) center / contain no-repeat;
}

.doc__icon {
  --icon: url('~/assets/icons/file-text.svg');
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  color: var(--color-text);
  mask-size: 16px;
}

.doc__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.doc__name {
  font-size: var(--text-sm);
  color: var(--color-heading);
}

.doc__state {
  font-size: var(--text-xs);
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.doc__state--missing {
  color: var(--color-error-strong);
}

.doc__view {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-md);
  background: var(--color-bg-card);
  color: var(--color-primary);
  cursor: pointer;
}

.doc__view:hover:not(:disabled) {
  background: var(--color-primary-soft);
}

.doc__view:disabled {
  border-color: var(--color-border-field);
  color: var(--color-text-light);
  cursor: not-allowed;
}

.doc__view[aria-busy='true'] {
  cursor: progress;
}

.doc__view:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.doc__eye {
  --icon: url('~/assets/icons/eye.svg');
  width: 18px;
  height: 18px;
}

.field-error {
  margin-top: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-error-strong);
}

/* ---------- 3. Decision ---------- */
.decision {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.notice {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
}

.notice--success {
  background: var(--color-success-bg);
  color: var(--color-success-text);
}

.notice--warning {
  background: var(--color-warning-bg);
  color: var(--color-warning-text);
}

.notice__list {
  margin-top: var(--space-1);
  padding-left: var(--space-5);
}

.note__head {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}

.note__label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
}

.note__req {
  font-size: var(--text-xs);
  color: var(--color-text);
}

.note__input {
  width: 100%;
  min-height: 80px;
  padding: var(--space-3);
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-md);
  background: var(--color-tablist-bg);
  font-family: var(--font-family);
  font-size: var(--text-sm);
  color: var(--color-heading);
  resize: vertical;
}

.note__input::placeholder {
  color: var(--color-text-light);
}

.note__input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 1px;
}

.note__input--error {
  border-color: var(--color-error-strong);
}

.decision__actions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
}

.act {
  min-height: 40px;
  padding: 0 var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-family: var(--font-family);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.act:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.act:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.act--reject {
  border-color: var(--color-error-strong);
  background: var(--color-bg-card);
  color: var(--color-error-strong);
}

.act--reject:hover:not(:disabled) {
  background: var(--color-error-soft);
}

.act--revise {
  border-color: var(--color-border-field);
  background: var(--color-bg-card);
  color: var(--color-heading);
}

.act--revise:hover:not(:disabled) {
  background: var(--color-warning-bg);
}

.act--approve {
  background: var(--color-primary);
  color: var(--color-text-white);
}

.act--approve:hover:not(:disabled) {
  background: var(--color-primary-dark);
}

.confirm-school {
  margin-top: var(--space-2);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
}

@media (max-width: 640px) {
  .card {
    padding: var(--space-4);
  }

  .identity__side {
    align-items: flex-start;
    margin-left: 0;
  }

  .decision__actions {
    grid-template-columns: 1fr;
  }
}
</style>
