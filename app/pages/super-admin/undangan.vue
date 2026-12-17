<script setup lang="ts">
/**
 * Super Admin - Buat Tautan (Figma "Admin Simas / Generate Tautan").
 * Generates a school registration link (POST /api/v1/admin/schools/invitation). The tracking table is on Proses Pendaftaran.
 * Header: "Telah Terdaftar" comes from the backend; "Tautan Aktif" is SAMPLE DATA (no endpoint yet).
 */
import linkGenerateIcon from '~/assets/icons/link-generate.svg'
import copyIcon from '~/assets/icons/copy.svg'
import shareIcon from '~/assets/icons/share.svg'
import type { InvitePayload } from '~/components/dashboard/InviteDialog.vue'

definePageMeta({ layout: 'dashboard', title: 'Buat Tautan' })
useHead({ title: 'Buat Tautan' })

const { generateInvitation, isLoading, error, invitationResult } = useSekolahInvitation()
const stats = useTrackingSekolah()
onMounted(() => { void stats.loadSummary() })
const registeredText = computed(() => {
  if (stats.summaryStatus.value === 'ready' && stats.registered.value !== null) return formatNumber(stats.registered.value)
  return stats.summaryStatus.value === 'error' ? '-' : '...'
})

// ---------- Generate ----------
const dialogOpen = ref(false)
// The answer to a copy shows on the button (copied) or under the link (blocked), never in a browser alert
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
let copyTimer: ReturnType<typeof setTimeout> | undefined

const openDialog = () => {
  error.value = null // no stale error from the last attempt
  dialogOpen.value = true
}

const onGenerate = async (payload: InvitePayload) => {
  copyState.value = 'idle'
  if (await generateInvitation(payload)) dialogOpen.value = false
}

const link = computed(() => invitationResult.value?.link ?? '')
const token = computed(() => tokenFromLink(link.value))
const validDays = computed(() => invitationResult.value?.expired_in_days ?? 7)

// ---------- Copy / share ----------
const copyLink = async () => {
  if (!link.value) return
  clearTimeout(copyTimer)
  try {
    await navigator.clipboard.writeText(link.value)
    copyState.value = 'copied'
    copyTimer = setTimeout(() => { copyState.value = 'idle' }, 2500)
  } catch {
    // No clipboard permission or an insecure page: the link stays selectable for a manual copy
    copyState.value = 'failed'
  }
}

const shareLink = async () => {
  if (!link.value) return
  const title = 'Tautan Registrasi Sekolah SIMAS'
  if (navigator.share) {
    // A cancelled share sheet rejects: nothing to report
    await navigator.share({ title, url: link.value }).catch(() => {})
    return
  }
  const to = encodeURIComponent(invitationResult.value?.email ?? '')
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(link.value)}`
}

onBeforeUnmount(() => clearTimeout(copyTimer))
</script>

<template>
  <div class="page">
    <!-- 1. Header halaman -->
    <section class="card page-head">
      <div class="page-head__text">
        <h2 class="page-head__title">Generate Tautan Registrasi Sekolah</h2>
        <p class="page-head__desc">
          Buat tautan undangan khusus dan terverifikasi untuk sekolah agar dapat mendaftar langsung ke sistem SIMAS.
        </p>
        <UiSampleNote v-if="stats.isSample">angka Tautan Aktif belum berasal dari server.</UiSampleNote>
      </div>
      <dl class="stats">
        <div class="stat">
          <dt class="stat__label">TAUTAN AKTIF</dt>
          <dd class="stat__value stat__value--primary">{{ stats.activeLinks }}</dd>
        </div>
        <div class="stat">
          <dt class="stat__label">TELAH TERDAFTAR</dt>
          <dd class="stat__value">
            {{ registeredText }}
            <span v-if="stats.summaryStatus.value === 'error'" class="sr-only">Gagal memuat jumlah sekolah terdaftar.</span>
          </dd>
          <dd v-if="stats.summaryStatus.value === 'error'" class="stat__retry">
            <button type="button" class="stat__retry-btn" @click="stats.loadSummary()">Coba lagi</button>
          </dd>
        </div>
      </dl>
    </section>

    <!-- 2. Generator + hasil -->
    <section class="card generator">
      <header class="section-head generator__head">
        <div>
          <h3 class="section-head__title">Buat Tautan Registrasi Baru</h3>
          <p class="generator__desc">
            Klik tombol untuk membuat tautan registrasi sekolah baru secara otomatis. Tautan aman dengan enkripsi token unik sekali pakai (single-use) dan masa aktif standar 7 hari.
          </p>
        </div>
        <button type="button" class="btn btn--generate" @click="openDialog">
          <img :src="linkGenerateIcon" alt="" width="18" height="12" />
          Generate Tautan Registrasi
        </button>
      </header>

      <div class="result" aria-live="polite">
        <div class="result__meta">
          <div class="result__title-row">
            <h4 class="result__title">Hasil Tautan Siap Kirim</h4>
            <span v-if="token" class="result__token" :title="token">TOKEN: {{ token }}</span>
          </div>
          <div class="result__rules">
            <span class="result__rule result__rule--primary">Single-use URL</span>
            <span class="result__rule">Masa berlaku: {{ validDays }} Hari</span>
          </div>
        </div>

        <div class="result__row">
          <div class="link-field">
            <input
              class="link-field__input"
              type="text"
              readonly
              aria-label="Tautan registrasi"
              placeholder="Tautan muncul di sini setelah dibuat"
              :value="link"
              @focus="($event.target as HTMLInputElement).select()"
            />
          </div>
          <div class="result__actions">
            <button type="button" class="btn btn--primary" :disabled="!link" @click="copyLink">
              <img :src="copyIcon" alt="" width="13" height="15" />
              {{ copyState === 'copied' ? 'Tersalin' : 'Salin Link' }}
            </button>
            <button type="button" class="btn btn--outline" :disabled="!link" @click="shareLink">
              <img :src="shareIcon" alt="" width="14" height="15" />
              Kirim Link
            </button>
          </div>
        </div>
        <p v-if="copyState === 'failed'" class="result__failed" role="alert">
          Link tidak dapat disalin otomatis. Pilih teks link di atas, lalu salin secara manual.
        </p>
      </div>
    </section>

    <DashboardInviteDialog
      :open="dialogOpen"
      :loading="isLoading"
      :error="error"
      @on-close="dialogOpen = false"
      @on-submit="onGenerate"
    />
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

/* ---------- 1. Header halaman ---------- */
.page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.page-head__text {
  display: flex;
  flex-direction: column;
  gap: 2.8px;
  max-width: 768px;
}

.page-head__title {
  padding-top: 2.2px;
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  line-height: 2.25rem;
  color: var(--color-heading);
}

.page-head__desc {
  max-width: 612px;
  font-size: var(--text-sm);
  line-height: 1.25rem;
  color: var(--color-text);
}

.stats {
  display: flex;
  gap: var(--space-2);
}

.stat {
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 5.5px;
  min-width: 112px;
  padding: var(--space-3) var(--space-3) 13.5px;
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-md);
  background: var(--color-bg-card);
  text-align: center;
}

.stat:last-child {
  min-width: 136px;
}

.stat__value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  line-height: 1.75rem;
  color: var(--color-heading);
}

.stat__value--primary {
  color: var(--color-primary);
}

/* The card is column-reverse: order -1 puts the retry link last, under the label */
.stat__retry {
  order: -1;
}

.stat__retry-btn {
  padding: 0;
  border: 0;
  background: none;
  font-family: var(--font-family);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  text-decoration: underline;
  cursor: pointer;
}

.stat__label {
  font-size: var(--text-xs);
  font-weight: var(--font-normal);
  line-height: 1rem;
  white-space: nowrap;
  color: var(--color-text);
}

/* ---------- Shared: card section head ---------- */
.section-head {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding-bottom: 17px;
  border-bottom: 1px solid var(--color-border-field);
}

.section-head__title {
  padding-top: 3px;
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  line-height: 1.75rem;
  color: var(--color-heading);
}

/* ---------- 2. Generator ---------- */
.generator {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.generator__head {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.generator__head > div {
  flex: 1 1 0;
  min-width: 0;
}

.generator__desc {
  font-size: var(--text-sm);
  line-height: 1.25rem;
  color: var(--color-text);
}

.generator__desc {
  max-width: 672px;
}

.btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-family: var(--font-family);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  line-height: 1.25rem;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn--primary,
.btn--generate {
  background: var(--color-primary);
  color: var(--color-text-white);
}

.btn--primary:hover:not(:disabled),
.btn--generate:hover {
  background: var(--color-primary-dark);
}

.btn--generate {
  gap: var(--space-2);
  padding: var(--space-3) var(--space-8);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-raised);
}

.btn--primary {
  padding: 10px var(--space-4);
  filter: drop-shadow(var(--shadow-button));
}

.btn--outline {
  padding: 10px var(--space-4);
  border-color: var(--color-border-field);
  background: var(--color-bg-card);
  color: var(--color-primary);
}

.btn--outline:hover:not(:disabled) {
  background: var(--color-primary-soft);
}

.result {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
}

.result__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}

.result__title-row {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  min-width: 0;
}

.result__title {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  line-height: 1.25rem;
  white-space: nowrap;
  color: var(--color-heading);
}

.result__token {
  min-width: 0;
  max-width: 220px;
  padding: 2px var(--space-2);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-primary-soft);
  font-size: var(--text-2xs);
  font-weight: var(--font-bold);
  line-height: 16.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--color-heading);
}

.result__rules {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  line-height: 1rem;
  white-space: nowrap;
}

.result__rule {
  color: var(--color-text);
}

.result__rule--primary {
  color: var(--color-primary);
}

.result__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.link-field {
  flex: 1 1 280px;
  min-width: 0;
  padding: 10px var(--space-4);
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-md);
  background: var(--color-bg-card);
  box-shadow: var(--shadow-inset);
}

.link-field__input {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 0;
  background: transparent;
  font-family: var(--font-family);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  line-height: 1rem;
  color: var(--color-primary);
  text-overflow: ellipsis;
}

.link-field__input::placeholder {
  font-weight: var(--font-normal);
  color: var(--color-text-light);
}

.link-field__input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.result__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.result__failed {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-error-bg);
  font-size: var(--text-sm);
  color: var(--color-error);
}

@media (max-width: 900px) {
  .generator__head {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 640px) {
  .card {
    padding: var(--space-4);
  }

  .result {
    padding: var(--space-4);
  }

  .result__actions,
  .btn--generate {
    width: 100%;
  }

  .result__actions > * {
    flex: 1;
  }
}
</style>
