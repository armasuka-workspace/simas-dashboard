<script setup lang="ts">
/**
 * Super Admin Dashboard Page
 * Includes: Generate School Invitation
 */
definePageMeta({
  middleware: ['auth']
})

const { logout, getUser } = useAuth()
const { generateInvitation, isLoading, error, invitationResult, reset } = useSekolahInvitation()
const config = useRuntimeConfig()

const user = getUser()

// Form state
const form = reactive({
  email: '',
  name: ''
})

// Form errors
const errors = reactive({
  email: '',
  name: ''
})

// Validation
const validateForm = (): boolean => {
  errors.email = ''
  errors.name = ''

  if (!form.email.trim()) {
    errors.email = 'Email wajib diisi'
    return false
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Format email tidak valid'
    return false
  }

  if (!form.name.trim()) {
    errors.name = 'Nama wajib diisi'
    return false
  }

  return true
}

// Submit handler
const handleSubmit = async () => {
  if (!validateForm()) return

  const result = await generateInvitation({
    email: form.email.trim(),
    name: form.name.trim()
  })

  if (result) {
    // Reset form after success
    form.email = ''
    form.name = ''
  }
}

// Reset form
const handleReset = () => {
  form.email = ''
  form.name = ''
  errors.email = ''
  errors.name = ''
  reset()
}

// Copy to clipboard
const copyLink = () => {
  if (invitationResult.value) {
    const link = `${window.location.origin}/auth/register-sekolah?token=${invitationResult.value.invitation_token}`
    navigator.clipboard.writeText(link)
    alert('Link berhasil disalin!')
  }
}

// Form filled state
const isFormFilled = computed(() =>
  form.email.trim().length > 0 && form.name.trim().length > 0
)
</script>

<template>
  <div class="dashboard-page">
    <!-- Header -->
    <header class="dashboard-header">
      <div class="header-content">
        <!-- Logo -->
        <div class="header-brand">
          <img
            src="~/assets/images/Logo.png"
            alt="SIMAS Logo"
            class="header-logo"
          />
        </div>

        <!-- User Info & Logout -->
        <div class="header-actions">
          <span class="user-role">Super Admin</span>
          <span class="user-name">{{ user?.name || 'User' }}</span>
          <UiButton
            variant="primary"
            size="sm"
            @click="logout"
          >
            Logout
          </UiButton>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="dashboard-main">
      <div class="dashboard-header-content">
        <h1 class="page-title">Dashboard Super Admin</h1>
        <p class="page-subtitle">Kelola undangan sekolah dan verifikasi pengajuan</p>
      </div>

      <!-- Invitation Form Section -->
      <section class="invitation-section">
        <div class="section-header">
          <h2 class="section-title">Undang Sekolah Baru</h2>
          <p class="section-desc">
            Kirimkan tautan undangan kepada sekolah untuk mendaftar.
            Link akan aktif selama 7 hari.
          </p>
        </div>

        <div class="form-card">
          <form @submit.prevent="handleSubmit" class="invitation-form">
            <!-- Email Field -->
            <div class="form-field">
              <label class="field-label">
                Email Sekolah <span class="required">*</span>
              </label>
              <UiTextInput
                v-model="form.email"
                type="email"
                placeholder="admin@sekolah.sch.id"
                :error="errors.email"
              />
            </div>

            <!-- Name Field -->
            <div class="form-field">
              <label class="field-label">
                Nama Admin Sekolah <span class="required">*</span>
              </label>
              <UiTextInput
                v-model="form.name"
                type="text"
                placeholder="Masukkan nama admin sekolah"
                :error="errors.name"
              />
            </div>

            <!-- Error Message -->
            <p v-if="error" class="error-message">{{ error }}</p>

            <!-- Form Actions -->
            <div class="form-actions">
              <UiButton
                type="button"
                variant="secondary"
                @click="handleReset"
              >
                Reset
              </UiButton>
              <UiButton
                type="submit"
                variant="primary"
                :loading="isLoading"
                :disabled="!isFormFilled"
                :filled="isFormFilled"
              >
                Kirim Undangan
              </UiButton>
            </div>
          </form>

          <!-- Success Result -->
          <div v-if="invitationResult" class="result-card">
            <div class="result-header">
              <img src="~/assets/icons/check-circle.svg" alt="" class="result-icon" />
              <h3 class="result-title">Undangan Berhasil Dibuat!</h3>
            </div>

            <div class="result-content">
              <p class="result-info">
                Link undangan telah dikirim ke email <strong>{{ invitationResult.email }}</strong>
              </p>

              <div class="invitation-details">
                <div class="detail-row">
                  <span class="detail-label">Token:</span>
                  <code class="detail-value">{{ invitationResult.invitation_token }}</code>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Berlaku hingga:</span>
                  <span class="detail-value">{{ new Date(invitationResult.expires_at).toLocaleString('id-ID') }}</span>
                </div>
              </div>

              <div class="link-preview">
                <span class="link-label">Link Undangan:</span>
                <code class="link-value">
                  {{ config.public.appUrl }}/auth/register-sekolah?token={{ invitationResult.invitation_token }}
                </code>
              </div>

              <div class="result-actions">
                <UiButton
                  type="button"
                  variant="secondary"
                  @click="copyLink"
                >
                  Salin Link
                </UiButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Future Features Placeholder -->
      <section class="future-section">
        <h2 class="section-title">Fitur Lainnya</h2>
        <div class="placeholder-cards">
          <div class="placeholder-card">
            <h3>Verifikasi Sekolah</h3>
            <p>Verifikasi pengajuan sekolah baru</p>
          </div>
          <div class="placeholder-card">
            <h3>Verifikasi KYC</h3>
            <p>Verifikasi data wali murid</p>
          </div>
          <div class="placeholder-card">
            <h3>Daftar Sekolah</h3>
            <p>Kelola data sekolah terverifikasi</p>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background-color: var(--color-bg);
}

.dashboard-header {
  background: var(--color-bg-card);
  border-bottom: 1px solid var(--color-border);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-logo {
  height: 24px;
  width: auto;
  object-fit: contain;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-role {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-full);
}

.user-name {
  font-size: var(--text-sm);
  color: var(--color-text);
}

.dashboard-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px;
}

.dashboard-header-content {
  margin-bottom: 32px;
}

.page-title {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--color-heading);
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: var(--text-base);
  color: var(--color-text);
}

/* Invitation Section */
.invitation-section {
  margin-bottom: 48px;
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
  margin-bottom: 8px;
}

.section-desc {
  font-size: var(--text-sm);
  color: var(--color-text);
}

.form-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.invitation-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text);
}

.required {
  color: var(--color-error);
}

.error-message {
  font-size: var(--text-sm);
  color: var(--color-error);
  padding: 12px;
  background: rgba(214, 69, 69, 0.1);
  border-radius: var(--radius-md);
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 8px;
}

/* Result Card */
.result-card {
  margin-top: 24px;
  padding: 24px;
  background: rgba(4, 151, 135, 0.05);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-lg);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.result-icon {
  width: 32px;
  height: 32px;
  color: var(--color-primary);
}

.result-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-info {
  font-size: var(--text-sm);
  color: var(--color-text);
}

.invitation-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background: var(--color-bg-card);
  border-radius: var(--radius-md);
}

.detail-row {
  display: flex;
  gap: 12px;
}

.detail-label {
  font-size: var(--text-sm);
  color: var(--color-text-light);
  min-width: 100px;
}

.detail-value {
  font-size: var(--text-sm);
  color: var(--color-text);
}

code {
  font-family: monospace;
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
}

.link-preview {
  padding: 16px;
  background: var(--color-bg);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.link-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text-light);
  text-transform: uppercase;
}

.link-value {
  font-size: var(--text-sm);
  color: var(--color-text);
  word-break: break-all;
}

.result-actions {
  display: flex;
  gap: 12px;
}

/* Future Section */
.future-section {
  margin-top: 48px;
}

.placeholder-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.placeholder-card {
  padding: 24px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.placeholder-card h3 {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--color-heading);
  margin-bottom: 8px;
}

.placeholder-card p {
  font-size: var(--text-sm);
  color: var(--color-text-light);
}

/* Responsive */
@media (max-width: 640px) {
  .dashboard-main {
    padding: 16px;
  }

  .header-content {
    padding: 12px 16px;
  }

  .form-card {
    padding: 16px;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions > * {
    width: 100%;
  }
}
</style>
