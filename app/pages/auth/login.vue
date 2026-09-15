<script setup lang="ts">
/**
 * Login Page - Fullscreen
 * SIMAS Authentication Page with role switching
 */
import type { UserRole } from '~/composables/useAuth'

definePageMeta({ layout: false })

// Composables
const { form, errors, selectedRole, isLoading, setRole, login } = useAuth()

// Toast state
interface Toast {
  show: boolean
  type: 'success' | 'error' | 'info'
  message: string
}
const toast = reactive<Toast>({ show: false, type: 'info', message: '' })

// State
const role = ref<UserRole>(selectedRole.value)
const showPassword = ref(false)

// Watchers
watch(role, (newRole) => setRole(newRole))

// Computed
const formTitle = computed(() =>
  role.value === 'guru' ? 'Akses Guru' : 'Akses Admin Sekolah'
)
const formDescription = computed(() =>
  role.value === 'guru'
    ? 'Silakan masukkan NIP/NUPTK dan kata sandi Anda.'
    : 'Silahkan masukkan email resmi sekolah dan kata sandi.'
)
const fieldLabel = computed(() =>
  role.value === 'guru' ? 'NIP/NUPTK' : 'Email Sekolah'
)
const fieldPlaceholder = computed(() =>
  role.value === 'guru'
    ? 'Masukkan NIP/NUPTK (18 digit)'
    : 'Masukkan email sekolah: admin@sekolah.sch.id'
)
const buttonText = computed(() =>
  role.value === 'guru' ? 'Masuk sebagai Guru' : 'Masuk sebagai Admin'
)
const modeLabel = computed(() =>
  role.value === 'guru' ? 'Mode Pengguna: Guru' : 'Mode Pengguna: Admin Sekolah'
)
const isFormFilled = computed(() =>
  form.identifier.trim().length > 0 && form.password.length > 0
)

// Actions
const togglePassword = () => { showPassword.value = !showPassword.value }

const showToast = (type: Toast['type'], message: string) => {
  toast.show = true
  toast.type = type
  toast.message = message
  setTimeout(() => { toast.show = false }, 4000)
}

const handleSubmit = async () => {
  const result = await login()
  if (result?.success) {
    showToast('success', 'Login berhasil! Mengalihkan ke dashboard...')
  } else if (result?.error) {
    showToast('error', result.error)
  }
}
</script>

<template>
  <div class="login-wrapper">
    <!-- Toast Notifications -->
    <Transition name="toast-list">
      <div v-if="toast.show" class="toast-container">
        <UiToast
          :type="toast.type"
          :message="toast.message"
          @close="toast.show = false"
        />
      </div>
    </Transition>

    <!-- Left Panel - Branding -->
    <aside class="panel-left">
      <!-- Background layers -->
      <div class="bg-base" />
      <div class="bg-gradient" />

      <!-- Bottom Line -->
      <div class="bottom-line">
        <img src="/images/line-hero.svg" alt="" />
      </div>

      <div class="panel-content">
        <!-- Brand -->
        <div class="brand">
          <img src="/icons/graduation-cap.svg" alt="SIMAS" class="brand-logo" />
          <span class="brand-name">SIMAS</span>
        </div>

        <!-- Hero Content - Centered -->
        <div class="hero">
          <span class="badge">Tahun Ajaran 2026/2027</span>
          <h1 class="hero-heading">
            Kelola Aktivitas Akademik<br />
            dengan Mudah &amp; Cepat
          </h1>
          <p class="hero-description">
            Kemudahan kelola presensi, hingga administrasi akademik
            dalam satu platform terpadu.
          </p>
        </div>

        <!-- Spacer for bottom -->
        <div class="spacer" />
      </div>
    </aside>

    <!-- Right Panel - Form -->
    <main class="panel-right">
      <div class="form-wrapper">
        <!-- Mode Badge -->
        <div class="mode-badge">
          <img src="/icons/container.svg" alt="" class="mode-icon" />
          <span>{{ modeLabel }}</span>
        </div>

        <!-- Role Switcher -->
        <AuthRoleSwitcher v-model="role" />

        <!-- Form Header -->
        <div class="form-header">
          <h2 class="form-title">{{ formTitle }}</h2>
          <p class="form-desc">{{ formDescription }}</p>
        </div>

        <!-- Login Form -->
        <form class="form" @submit.prevent="handleSubmit">
          <UiTextInput
            v-model="form.identifier"
            :label="fieldLabel"
            :placeholder="fieldPlaceholder"
            :error="errors.identifier"
            required
          />

          <div class="password-field">
            <label class="field-label">
              Kata Sandi <span class="required">*</span>
            </label>
            <div class="input-wrapper" :class="{ error: errors.password }">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Masukan kata sandi"
                class="input"
                autocomplete="current-password"
              />
              <button type="button" class="toggle-btn" @click="togglePassword" aria-label="Toggle password visibility">
                <img :src="showPassword ? '/icons/eye-off.svg' : '/icons/eye.svg'" alt="" class="toggle-icon" />
              </button>
            </div>
            <p v-if="errors.password" class="field-error">{{ errors.password }}</p>
          </div>

          <div class="options">
            <a href="#" class="forgot-link">Lupa kata sandi?</a>
          </div>

          <div class="form-bottom">
            <UiCheckbox v-model="form.rememberMe" label="Ingat Saya" />
          </div>

          <UiButton
            type="submit"
            :loading="isLoading"
            :disabled="!isFormFilled"
            :filled="isFormFilled"
            class="submit-btn"
          >
            {{ buttonText }}
          </UiButton>
        </form>
      </div>
    </main>
  </div>
</template>

<style>
/* Toast Container */
.toast-container {
  position: fixed;
  top: var(--space-6);
  right: var(--space-6);
  z-index: 9999;
}

.toast-list-enter-active,
.toast-list-leave-active {
  transition: all 0.3s ease;
}

.toast-list-enter-from,
.toast-list-leave-to {
  opacity: 0;
  transform: translateX(100px);
}

/* Page-specific styles only */
.login-wrapper {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

/* Left Panel */
.panel-left {
  position: relative;
  width: 45%;
  height: 100vh;
  overflow: hidden;
}

/* Background layers */
.bg-base {
  position: absolute;
  inset: 0;
  background: url('/images/hero-bg.png') center/cover no-repeat;
  z-index: 1;
}

.bg-gradient {
  position: absolute;
  inset: 0;
  background: url('/images/gradient.svg') center/cover no-repeat;
  z-index: 2;
  opacity: 1; /* ⬅️ Ubah nilai ini untuk atur ketebalan gradasi (0.0 - 1.0) */
}

/* Bottom Line */
.bottom-line {
  position: absolute;
  bottom: 40px; /* ⬅️ Ubah nilai ini untuk geser ke atas/bawah */
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  z-index: 3;
}

.bottom-line img {
  width: 80%; /* ⬅️ Ubah nilai ini untuk panjang garis */
  height: auto;
}

.panel-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: var(--space-10);
}

.brand {
  position: absolute;
  top: var(--space-10);
  left: 10%;
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.brand-logo {
  width: 40px;
  height: 40px;
}

.brand-name {
  font-size: 28px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.02em;
}

.hero {
  position: absolute;
  top: 50%;
  left: 10%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  align-self: flex-start;
}

.hero-heading {
  font-size: 42px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.hero-description {
  font-size: 16px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
  max-width: 480px;
}

.spacer {
  display: none;
}

/* Right Panel */
.panel-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-12);
  background: var(--color-bg-card);
}

.form-wrapper {
  width: 100%;
  max-width: 448px;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.mode-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 3px 11px;
  background: var(--color-bg);
  border-radius: var(--radius-full);
  align-self: flex-start;
}

.mode-icon {
  width: 14px;
  height: 11px;
}

.mode-badge span {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
}

.form-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.form-title {
  font-size: var(--text-3xl);
  font-weight: var(--font-extrabold);
  color: var(--color-heading);
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.form-desc {
  font-size: var(--text-sm);
  color: var(--color-text);
  line-height: var(--leading-normal);
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.field-label {
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--color-text);
}

.required {
  color: var(--color-error);
}

.password-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border-field);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-field);
  transition: border-color 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: var(--color-primary);
}

.input-wrapper.error {
  border-color: var(--color-error);
}

.input {
  flex: 1;
  width: 100%;
  height: 40px;
  padding: var(--space-2) var(--space-3);
  border: none;
  background: transparent;
  font-family: var(--font-family);
  font-size: var(--text-sm);
  color: var(--color-text);
  outline: none;
}

.input::placeholder {
  color: var(--color-text-light);
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-2) var(--space-3);
  background: none;
  border: none;
  cursor: pointer;
}

.toggle-icon {
  width: 14px;
  height: 14px;
}

.field-error {
  font-size: var(--text-xs);
  color: var(--color-error);
  line-height: var(--leading-normal);
}

.options {
  display: flex;
  justify-content: flex-end;
}

.forgot-link {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.form-bottom {
  margin-top: 16px;
}

.submit-btn {
  width: 100%;
  margin-top: 16px;
}

/* ============================================
   RESPONSIVE STYLES
   ============================================ */

/* Tablet (max-width: 1024px) */
@media (max-width: 1024px) {
  .panel-left {
    width: 40%;
  }

  .hero-heading {
    font-size: 32px;
  }

  .brand-name {
    font-size: 24px;
  }

  .brand-logo {
    width: 32px;
    height: 32px;
  }
}

/* Mobile Landscape (max-width: 900px) */
@media (max-width: 900px) {
  .login-wrapper {
    flex-direction: column;
  }

  .panel-left {
    width: 100%;
    height: auto;
    min-height: 45vh;
    padding: var(--space-6);
  }

  .panel-content {
    padding: var(--space-6);
  }

  .brand {
    position: relative;
    top: auto;
    left: auto;
  }

  .hero {
    position: relative;
    top: auto;
    left: auto;
    transform: none;
    padding: var(--space-4) 0;
  }

  .hero-heading {
    font-size: 24px;
  }

  .hero-description {
    font-size: 14px;
    max-width: 100%;
  }

  .badge {
    padding: 6px 12px;
    font-size: 11px;
  }

  .brand-name {
    font-size: 22px;
  }

  .bottom-line {
    bottom: 20px;
  }

  .bottom-line img {
    width: 70%;
  }

  .panel-right {
    padding: var(--space-6);
  }

  .form-wrapper {
    max-width: 100%;
    gap: var(--space-4);
  }

  .form-title {
    font-size: var(--text-2xl);
  }
}

/* Mobile Portrait (max-width: 640px) */
@media (max-width: 640px) {
  .panel-left {
    min-height: 35vh;
    padding: var(--space-4);
  }

  .panel-content {
    padding: var(--space-4);
  }

  .hero {
    gap: var(--space-3);
  }

  .hero-heading {
    font-size: 20px;
    line-height: 1.2;
  }

  .hero-description {
    font-size: 13px;
    line-height: 1.5;
  }

  .brand-logo {
    width: 28px;
    height: 28px;
  }

  .brand-name {
    font-size: 20px;
  }

  .bottom-line {
    display: none;
  }

  .panel-right {
    padding: var(--space-4);
  }

  .form-title {
    font-size: var(--text-xl);
  }

  .form-desc {
    font-size: var(--text-xs);
  }

  .role-tabs {
    flex-direction: column;
    gap: var(--space-2);
  }

  .role-tab {
    width: 100%;
    padding: 10px 14px;
  }

  .role-tab.active {
    width: 100%;
    padding: 11px 15px;
  }
}

/* Small Mobile (max-width: 400px) */
@media (max-width: 400px) {
  .hero-heading {
    font-size: 18px;
  }

  .hero-description {
    font-size: 12px;
  }

  .badge {
    padding: 4px 10px;
    font-size: 10px;
  }

  .brand-logo {
    width: 24px;
    height: 24px;
  }

  .brand-name {
    font-size: 18px;
  }
}
</style>
