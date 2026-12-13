<script setup lang="ts">
/**
 * Super Admin Login Page - Fullscreen
 * Hidden from main login page - accessed via direct URL
 * Route: /auth/login-super-admin
 */
import IconEye from '~/assets/icons/eye.svg'
import IconEyeOff from '~/assets/icons/eye-off.svg'

definePageMeta({ layout: false })

// Composables
const { form, errors, isLoading, setRole, login } = useAuth()

// Toast state
interface Toast {
  show: boolean
  type: 'success' | 'error' | 'info'
  message: string
}
const toast = reactive<Toast>({ show: false, type: 'info', message: '' })

// State
const showPassword = ref(false)

// Set role to super_admin on mount
onMounted(() => {
  setRole('super_admin')
})

// Computed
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

    <!-- Mobile Layout: Full-screen with background + floating card -->
    <div class="mobile-layout">
      <!-- Background with gradient and image -->
      <div class="mobile-bg">
        <div class="bg-gradient-overlay" />
        <div class="bg-blur-circle" />
        <div class="bg-image-container">
          <img src="~/assets/images/hero-bg.png" alt="" class="bg-image" />
        </div>
      </div>

      <!-- Main Content Container -->
      <div class="mobile-content">
        <!-- Brand Header -->
        <div class="brand-header">
          <div class="brand-logo-container">
            <img src="~/assets/images/Logo.png" alt="SIMAS" class="brand-logo" />
          </div>
          <div class="brand-badge">
            <span>Tahun Ajaran 2026/2027</span>
          </div>
          <h1 class="brand-heading">
            Kelola Aktivitas Akademik<br />
            dengan Mudah &amp; Cepat
          </h1>
          <p class="brand-description">
            Kemudahan kelola presensi, hingga administrasi akademik
            dalam satu platform terpadu.
          </p>
        </div>

        <!-- Form Card -->
        <div class="form-card">
          <!-- Form Header -->
          <div class="form-header-mobile">
            <h2 class="form-title-mobile">Akses Admin SIMAS</h2>
            <p class="form-desc-mobile">Silakan masukkan email dan kata sandi Anda.</p>
          </div>

          <!-- Login Form -->
          <form class="login-form" @submit.prevent="handleSubmit">
            <div class="form-field">
              <label class="field-label">
                Email <span class="required">*</span>
              </label>
              <UiTextInput
                v-model="form.identifier"
                type="email"
                placeholder="Masukkan email"
                :error="errors.identifier"
                required
              />
            </div>

            <div class="form-field">
              <label class="field-label">
                Kata Sandi <span class="required">*</span>
              </label>
              <div class="input-wrapper" :class="{ error: errors.password }">
                <input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Masukan kata sandi"
                  class="password-input"
                  autocomplete="current-password"
                />
                <button type="button" class="toggle-btn" aria-label="Toggle password visibility" @click="togglePassword">
                  <img :src="showPassword ? IconEyeOff : IconEye" alt="" class="toggle-icon" />
                </button>
              </div>
              <p v-if="errors.password" class="field-error">{{ errors.password }}</p>
            </div>

            <div class="form-options-mobile">
              <a href="#" class="forgot-link">Lupa kata sandi?</a>
              <div class="checkbox-wrapper">
                <UiCheckbox v-model="form.rememberMe" label="Ingat Saya" />
              </div>
            </div>

            <UiButton
              type="submit"
              :loading="isLoading"
              :disabled="!isFormFilled"
              :filled="isFormFilled"
              class="submit-btn-mobile"
            >
              Masuk
            </UiButton>
          </form>
        </div>
      </div>

      <!-- Bottom Line -->
      <div class="bottom-line-container">
        <div class="bottom-line" />
      </div>
    </div>

    <!-- Desktop Layout: Split panel -->
    <aside class="panel-left">
      <div class="bg-base" />
      <div class="bg-gradient" />

      <div class="bottom-line-desktop">
        <img src="~/assets/images/line-hero.svg" alt="" />
      </div>

      <div class="panel-content">
        <div class="brand">
          <img src="~/assets/images/Logo.png" alt="SIMAS" class="brand-logo" />
        </div>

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

        <div class="spacer" />
      </div>
    </aside>

    <main class="panel-right">
      <div class="form-wrapper">
        <!-- Form Header -->
        <div class="form-header">
          <h2 class="form-title">Akses Admin SIMAS</h2>
          <p class="form-desc">Silakan masukkan email dan kata sandi Anda.</p>
        </div>

        <form class="form" @submit.prevent="handleSubmit">
          <UiTextInput
            v-model="form.identifier"
            label="Email"
            type="email"
            placeholder="Masukkan email"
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
              <button type="button" class="toggle-btn" aria-label="Toggle password visibility" @click="togglePassword">
                <img :src="showPassword ? IconEyeOff : IconEye" alt="" class="toggle-icon" />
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
            Masuk
          </UiButton>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Toast Container */
.toast-container {
  position: fixed;
  top: var(--space-6);
  right: var(--space-6);
  left: var(--space-6);
  z-index: 9999;
}

@media (min-width: 640px) {
  .toast-container {
    left: auto;
    width: 360px;
  }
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

/* Page wrapper */
.login-wrapper {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

/* ============================================
   MOBILE LAYOUT (max-width: 639px)
   Full-screen with background + floating card
   ============================================ */

.mobile-layout {
  display: none;
  position: relative;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  overflow-y: auto;
  overflow-x: hidden;
}

@media (max-width: 639px) {
  .mobile-layout {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    min-height: 100dvh;
  }

  .login-wrapper .panel-left,
  .login-wrapper .panel-right {
    display: none;
  }
}

/* Background Layers - Fixed position, fill entire viewport */
.mobile-bg {
  position: fixed;
  inset: 0;
  z-index: 1;
}

.bg-gradient-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    180deg,
    rgba(4, 151, 135, 0.4) 0%,
    rgba(14, 142, 107, 0.8) 50%,
    rgba(0, 135, 99, 0.87) 100%
  );
}

.bg-blur-circle {
  position: absolute;
  bottom: -128px;
  left: -27px;
  width: 256px;
  height: 256px;
  background: rgba(52, 211, 153, 0.15);
  border-radius: 9999px;
  filter: blur(32px);
  z-index: 3;
}

.bg-image-container {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Main Content */
.mobile-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  padding: 16px;
  padding-top: 0;
  min-height: 100dvh;
  padding-bottom: 40px;
  overflow-y: auto;
}

/* Brand Header */
.brand-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 11px;
  padding-top: 8px;
  flex-shrink: 0;
}

.brand-logo-container {
  width: 105px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.brand-logo-container .brand-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 13px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  color: #f3f7f8;
  flex-shrink: 0;
}

.brand-heading {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  line-height: 28px;
  text-align: center;
}

.brand-description {
  font-size: 14px;
  font-weight: 600;
  color: #e2e8f0;
  line-height: 20px;
  text-align: center;
}

/* Form Card - Scrollable if needed */
.form-card {
  background: #ffffff;
  border: 1px solid #ebebec;
  border-radius: 8px;
  padding: 16px 24px 24px;
  margin-top: 34px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex-shrink: 0;
  box-shadow:
    0px 2px 4px rgba(0, 0, 0, 0.06),
    0px -6px 6px rgba(0, 0, 0, 0.03),
    0px 14px 14px rgba(0, 0, 0, 0.08);
}

/* Form Header Mobile */
.form-header-mobile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 4px;
}

.form-title-mobile {
  font-size: 18px;
  font-weight: 800;
  color: #08201d;
  line-height: 28px;
}

.form-desc-mobile {
  font-size: 12px;
  font-weight: 400;
  color: #4f625f;
  line-height: 16px;
}

/* Login Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 8px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 12px;
  font-weight: 700;
  color: #4f625f;
}

.required {
  color: #d64545;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #d4d4d8;
  border-radius: 12px;
  padding: 0 12px;
  height: 40px;
  box-shadow:
    0px 2px 2px rgba(0, 0, 0, 0.04),
    0px 1px 1px rgba(0, 0, 0, 0.06),
    0px 0px 0.5px rgba(0, 0, 0, 0.06);
  transition: border-color 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: #049787;
}

.input-wrapper.error {
  border-color: #d64545;
}

.password-input {
  flex: 1;
  width: 100%;
  height: 100%;
  border: none;
  background: transparent;
  font-family: var(--font-family);
  font-size: 14px;
  color: #4f625f;
  outline: none;
}

.password-input::placeholder {
  color: #a1a1aa;
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
}

.toggle-icon {
  width: 12px;
  height: 12px;
  opacity: 0.6;
}

.field-error {
  font-size: 12px;
  color: #d64545;
  line-height: 16px;
}

/* Form Options Mobile */
.form-options-mobile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
  align-self: flex-start;
}

.forgot-link {
  font-size: 14px;
  font-weight: 600;
  color: #049787;
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* Submit Button Mobile */
.submit-btn-mobile {
  width: 100%;
  height: 40px;
  font-size: 14px;
  font-weight: 600;
}

/* Bottom Line */
.bottom-line-container {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 5;
  padding: 0 16px 16px;
}

.bottom-line {
  height: 1px;
  background: rgba(255, 255, 255, 0.6);
}

/* ============================================
   DESKTOP LAYOUT (min-width: 640px)
   Split panel design
   ============================================ */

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
  background: url('~/assets/images/hero-bg.png') center/cover no-repeat;
  z-index: 1;
}

.bg-gradient {
  position: absolute;
  inset: 0;
  background: url('~/assets/images/gradient.svg') center/cover no-repeat;
  z-index: 2;
  opacity: 1;
}

/* Bottom Line Desktop */
.bottom-line-desktop {
  position: absolute;
  bottom: 40px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  z-index: 3;
}

.bottom-line-desktop img {
  width: 80%;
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
  height: 36px;
  width: auto;
  object-fit: contain;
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

.password-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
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

.form-bottom {
  margin-top: 16px;
}

.submit-btn {
  width: 100%;
  margin-top: 16px;
}

/* ============================================
   RESPONSIVE ADJUSTMENTS
   ============================================ */

/* Mobile Landscape / Foldable Folded */
@media (max-height: 500px) and (max-width: 900px) {
  .mobile-layout {
    flex-direction: row;
  }

  .mobile-bg {
    width: 40%;
  }

  .mobile-content {
    width: 60%;
    min-height: 100vh;
    padding: var(--space-4);
    padding-bottom: var(--space-4);
  }

  .brand-header {
    gap: var(--space-2);
    padding-top: 0;
  }

  .brand-heading {
    font-size: 16px;
    line-height: 1.2;
  }

  .brand-description {
    font-size: 10px;
    line-height: 1.4;
  }

  .brand-badge {
    padding: 4px 8px;
    font-size: 9px;
  }

  .form-card {
    margin-top: var(--space-4);
    padding: var(--space-3) var(--space-4);
    gap: var(--space-3);
  }

  .form-title-mobile {
    font-size: var(--text-base);
  }

  .bottom-line-container {
    position: fixed;
    bottom: 16px;
    padding: 0 16px;
  }

  .login-form {
    gap: var(--space-3);
  }
}

/* Tablet Portrait */
@media (min-width: 640px) and (max-width: 839px) {
  .panel-left {
    width: 40%;
  }

  .hero-heading {
    font-size: 28px;
  }

  .brand-name {
    font-size: 22px;
  }

  .hero-description {
    font-size: 14px;
  }

  .panel-right {
    padding: var(--space-8);
  }

  .form-wrapper {
    gap: var(--space-5);
  }
}

/* Foldable Unfolded */
@media (min-width: 840px) and (max-width: 1024px) {
  .panel-left {
    width: 42%;
  }

  .hero-heading {
    font-size: 34px;
  }

  .hero-description {
    font-size: 15px;
  }

  .panel-right {
    padding: var(--space-8);
  }
}

/* Desktop */
@media (min-width: 1025px) {
  .panel-left {
    width: 45%;
  }

  .hero-heading {
    font-size: 42px;
  }

  .brand-name {
    font-size: 28px;
  }

  .brand-logo {
    height: 36px;
    width: auto;
  }
}

/* ============================================
   FOLDABLE DEVICE SUPPORT
   ============================================ */

@media (horizontal-viewport-segments: 2) {
  .mobile-layout {
    flex-direction: row;
  }

  .mobile-bg {
    width: 50%;
    min-height: 100vh;
    height: 100vh;
  }

  .mobile-content {
    width: 50%;
  }

  .brand-heading {
    font-size: 36px;
  }

  .brand-description {
    font-size: 16px;
    max-width: 520px;
  }

  .brand-badge {
    padding: 8px 16px;
    font-size: 13px;
  }

  .panel-right {
    width: 50%;
    padding: var(--space-10);
  }

  .form-wrapper {
    max-width: 420px;
    gap: var(--space-6);
  }
}

@media (vertical-viewport-segments: 2) {
  .mobile-layout {
    flex-direction: column;
  }

  .mobile-bg {
    width: 100%;
    min-height: 30vh;
    max-height: 35vh;
  }

  .mobile-content {
    width: 100%;
    min-height: 65vh;
    padding: var(--space-6);
  }

  .brand-heading {
    font-size: 22px;
  }

  .brand-description {
    font-size: 13px;
  }

  .bottom-line-container {
    bottom: 20px;
  }
}

/* ============================================
   SAFE AREA INSETS
   ============================================ */
@supports (padding: env(safe-area-inset-top)) {
  .mobile-content {
    padding-left: max(16px, env(safe-area-inset-left));
    padding-right: max(16px, env(safe-area-inset-right));
    padding-bottom: max(40px, env(safe-area-inset-bottom));
    padding-top: max(16px, env(safe-area-inset-top));
  }
}

/* ============================================
   EXTREMELY SMALL SCREENS
   ============================================ */
@media (max-width: 359px) {
  .mobile-content {
    padding: 12px;
    padding-bottom: 32px;
  }

  .brand-header {
    gap: 8px;
    padding-top: 6px;
  }

  .brand-heading {
    font-size: 18px;
    line-height: 22px;
  }

  .brand-description {
    font-size: 11px;
    line-height: 14px;
  }

  .brand-badge {
    padding: 3px 8px;
    font-size: 9px;
  }

  .brand-logo-container {
    width: 90px;
    height: 30px;
  }

  .form-card {
    padding: 12px 14px 16px;
    margin-top: 24px;
    gap: 16px;
  }

  .form-header-mobile {
    gap: 2px;
    padding-top: 4px;
  }

  .form-title-mobile {
    font-size: 15px;
    line-height: 22px;
  }

  .form-desc-mobile {
    font-size: 10px;
    line-height: 14px;
  }

  .login-form {
    gap: 14px;
  }

  .form-field {
    gap: 4px;
  }

  .field-label {
    font-size: 11px;
  }

  .input-wrapper {
    height: 36px;
    border-radius: 10px;
    padding: 0 10px;
  }

  .password-input {
    font-size: 12px;
  }

  .form-options-mobile {
    gap: 2px;
  }

  .forgot-link {
    font-size: 11px;
  }

  .submit-btn-mobile {
    height: 36px;
    font-size: 12px;
    margin-top: 4px;
  }
}

/* ============================================
   REDUCED MOTION
   ============================================ */
@media (prefers-reduced-motion: reduce) {
  .toast-list-enter-active,
  .toast-list-leave-active {
    transition: none;
  }

  .toast-list-enter-from,
  .toast-list-leave-to {
    transform: none;
  }
}
</style>
