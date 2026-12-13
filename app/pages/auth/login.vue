<script setup lang="ts">
/**
 * Login Page - Fullscreen
 * SIMAS Authentication Page with role switching (2 visible roles)
 * Note: Super Admin is hidden from UI
 */
import type { UserRole } from '~/composables/useAuth'

import IconEye from '~/assets/icons/eye.svg'
import IconEyeOff from '~/assets/icons/eye-off.svg'

definePageMeta({ layout: false })

// ============================================
// Computed Values
// ============================================

/**
 * Get current academic year dynamically
 * Format: 2026/2027 (current year / next year)
 */
const currentAcademicYear = computed(() => {
  const year = new Date().getFullYear()
  return `${year}/${year + 1}`
})

// ============================================
// Composables
// ============================================
const { form, errors, isLoading, showPassword, setRole, login, togglePassword } = useAuth()

// Toast state
interface Toast {
  show: boolean
  type: 'success' | 'error' | 'info'
  message: string
}
const toast = reactive<Toast>({ show: false, type: 'info', message: '' })

// State - default to tenaga_pendidik (Guru)
const role = ref<UserRole>('tenaga_pendidik')

// Watchers
watch(role, (newRole) => setRole(newRole))

// Role labels mapping (only 2 visible roles)
// Super Admin is hidden - use separate login page at /auth/login-super-admin
const roleLabels: Record<UserRole, { title: string; description: string; fieldLabel: string; fieldPlaceholder: string; buttonText: string }> = {
  super_admin: {
    title: 'Akses Super Admin',
    description: 'Masuk sebagai Super Admin SIMAS. Gunakan email dan kata sandi yang telah diberikan.',
    fieldLabel: 'Email',
    fieldPlaceholder: 'superadmin@simas.id',
    buttonText: 'Masuk sebagai Super Admin'
  },
  admin_sekolah: {
    title: 'Akses Admin Sekolah',
    description: 'Silakan masukkan email resmi sekolah dan kata sandi Anda.',
    fieldLabel: 'Email Sekolah',
    fieldPlaceholder: 'admin@sekolah.sch.id',
    buttonText: 'Masuk sebagai Admin Sekolah'
  },
  tenaga_pendidik: {
    title: 'Akses Guru',
    description: 'Silakan masukkan NIP atau NUPTK dan kata sandi Anda.',
    fieldLabel: 'NIP / NUPTK',
    fieldPlaceholder: 'Masukkan NIP atau NUPTK',
    buttonText: 'Masuk sebagai Guru'
  }
}

// Computed
const formTitle = computed(() => roleLabels[role.value].title)
const formDescription = computed(() => roleLabels[role.value].description)
const fieldLabel = computed(() => roleLabels[role.value].fieldLabel)
const fieldPlaceholder = computed(() => roleLabels[role.value].fieldPlaceholder)
const buttonText = computed(() => roleLabels[role.value].buttonText)
const isFormFilled = computed(() =>
  form.identifier.trim().length > 0 && form.password.length > 0
)

// Actions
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
  } else if (result?.forcePasswordUpdate) {
    showToast('info', result.error ?? '')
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
        <div class="bg-blur-circle bg-blur-circle-top" />
        <div class="bg-blur-circle bg-blur-circle-bottom" />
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
            <span>Tahun Ajaran {{ currentAcademicYear }}</span>
          </div>
          <h1 class="brand-heading">
            Kelola Aktivitas Akademik<br />
            dengan Mudah&nbsp;&amp;&nbsp;Cepat
          </h1>
          <p class="brand-description">
            Kemudahan kelola presensi, hingga administrasi akademik
            dalam satu platform terpadu.
          </p>
        </div>

        <!-- Form Card -->
        <div class="form-card">
          <!-- Role Switcher - iPhone Duo Responsive (Horizontal Tabs) -->
          <div class="role-switcher">
            <div class="role-label">PILIH PERAN AKUN</div>
            <div class="role-tabs">
              <!-- Guru (LEFT) -->
              <button
                type="button"
                class="role-tab"
                :class="{ active: role === 'tenaga_pendidik' }"
                @click="role = 'tenaga_pendidik'"
              >
                <span class="role-icon role-icon--guru" aria-hidden="true" />
                <span :class="{ 'text-active': role === 'tenaga_pendidik' }">Guru</span>
              </button>
              <!-- Admin Sekolah (RIGHT) -->
              <button
                type="button"
                class="role-tab"
                :class="{ active: role === 'admin_sekolah' }"
                @click="role = 'admin_sekolah'"
              >
                <span class="role-icon role-icon--admin" aria-hidden="true" />
                <span :class="{ 'text-active': role === 'admin_sekolah' }">Admin Sekolah</span>
              </button>
            </div>
          </div>

          <!-- Form Header -->
          <div class="form-header-mobile">
            <h2 class="form-title-mobile">{{ formTitle }}</h2>
            <p class="form-desc-mobile">{{ formDescription }}</p>
          </div>

          <!-- Login Form -->
          <form class="login-form" @submit.prevent="handleSubmit">
            <div class="form-field">
              <label class="field-label">
                {{ fieldLabel }} <span class="required">*</span>
              </label>
              <UiTextInput
                v-model="form.identifier"
                :placeholder="fieldPlaceholder"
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
              {{ buttonText }}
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
          <span class="badge">Tahun Ajaran {{ currentAcademicYear }}</span>
          <h1 class="hero-heading">
            Kelola Aktivitas Akademik
            dengan Mudah&nbsp;&amp;&nbsp;Cepat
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
        <AuthRoleSwitcher v-model="role" />

        <div class="form-header">
          <h2 class="form-title">{{ formTitle }}</h2>
          <p class="form-desc">{{ formDescription }}</p>
        </div>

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
            {{ buttonText }}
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
  width: 100%;
  height: 100vh;
  height: 100dvh;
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
  background: radial-gradient(
    ellipse at 90% 10%,
    rgba(108, 189, 161, 0.4) 0%,
    rgba(54, 162, 130, 0.635) 14%,
    rgba(27, 149, 115, 0.75) 20%,
    rgba(14, 142, 107, 0.81) 24%,
    rgba(0, 135, 99, 0.87) 27%,
    rgba(0, 135, 99, 0.95) 100%
  );
}

.bg-blur-circle {
  position: absolute;
  border-radius: 9999px;
  filter: blur(32px);
  z-index: 3;
}

.bg-blur-circle-top {
  top: -64px;
  right: -64px;
  width: 256px;
  height: 256px;
  background: rgba(96, 165, 250, 0.2);
}

.bg-blur-circle-bottom {
  bottom: -64px;
  left: -64px;
  width: 256px;
  height: 256px;
  background: rgba(52, 211, 153, 0.15);
}

.bg-image-container {
  position: absolute;
  inset: 0;
  z-index: 1;
  mix-blend-mode: overlay;
  opacity: 0.25;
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
  color: var(--color-bg);
  flex-shrink: 0;
}

.brand-heading {
  font-size: 30px;
  font-weight: 700;
  color: var(--color-text-white);
  line-height: 1.2;
  text-align: center;
  letter-spacing: -0.02em;
}

.brand-description {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-white);
  opacity: 0.9;
  line-height: 1.5;
  text-align: center;
  max-width: 406px;
}

/* Form Card - Scrollable if needed */
.form-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 16px 24px 24px;
  margin-top: 34px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  flex-shrink: 0;
  box-shadow:
    0px 2px 4px rgba(0, 0, 0, 0.06),
    0px -6px 6px rgba(0, 0, 0, 0.03),
    0px 14px 14px rgba(0, 0, 0, 0.08);
}

/* Role Switcher - Mobile (Horizontal Tabs like Figma) */
.role-switcher {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.role-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-text);
  text-align: center;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.role-tabs {
  display: flex;
  gap: 4px;
  padding: 7px;
  background: var(--color-bg);
  border-radius: 16px;
}

.role-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 50px;
  padding: 13px 17px;
  border: none;
  border-radius: 12px;
  background: transparent;
  font-family: var(--font-family);
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.role-tab.active {
  background: var(--color-bg-card);
  border: 1px solid rgba(226, 232, 240, 0.8);
  box-shadow: 0px 1px 1px rgba(0, 0, 0, 0.05);
  color: var(--color-primary);
}

.role-tab span {
  font-weight: 600;
  transition: all 0.2s ease;
}

.role-tab span.text-active {
  font-weight: 700;
  color: var(--color-primary);
}

.role-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  background-color: currentColor; /* follows the tab colour: grey idle, green active */
  -webkit-mask: var(--icon) center / contain no-repeat;
  mask: var(--icon) center / contain no-repeat;
  transition: background-color 0.2s ease;
}

.role-icon--guru {
  --icon: url('~/assets/icons/person.svg');
}

.role-icon--admin {
  --icon: url('~/assets/icons/person-book.svg');
}

/* Form Header Mobile */
.form-header-mobile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 8px;
}

.form-title-mobile {
  font-size: 30px;
  font-weight: 800;
  color: var(--color-heading);
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.form-desc-mobile {
  font-size: 14px;
  font-weight: 400;
  color: var(--color-text);
  line-height: 1.5;
}

/* Login Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 8px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 14px;
  font-weight: 400;
  color: var(--color-text);
}

.required {
  color: var(--color-error);
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border-field);
  border-radius: 12px;
  padding: 0 12px;
  height: 40px;
  box-shadow: var(--shadow-field);
  transition: border-color 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-field), 0 0 0 3px rgba(4, 151, 135, 0.1);
}

.input-wrapper.error {
  border-color: var(--color-error);
}

.password-input {
  flex: 1;
  width: 100%;
  height: 100%;
  border: none;
  background: transparent;
  font-family: var(--font-family);
  font-size: 14px;
  color: var(--color-text);
  outline: none;
}

.password-input::placeholder {
  color: var(--color-text-light);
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
  width: 14px;
  height: 14px;
  opacity: 0.6;
}

.field-error {
  font-size: 12px;
  color: var(--color-error);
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
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* Submit Button Mobile */
.submit-btn-mobile {
  width: 100%;
  height: 40px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 12px;
}

/* Bottom Line */
.bottom-line-container {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 5;
  padding: 16px 16px 16px;
}

.bottom-line {
  height: 1px;
  background: rgba(255, 255, 255, 0.6);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* ============================================
   DESKTOP LAYOUT (min-width: 640px)
   Split panel design
   ============================================ */

/* Left Panel
   Fluid by design: the panel is a size container, so every size below scales
   with the panel's own width (cqi), not the viewport. Works for any split ratio
   (desktop, tablet, foldable unfolded) without per-device breakpoints. */
.panel-left {
  position: relative;
  width: 45%;
  height: 100%;
  flex-shrink: 0;
  overflow: hidden;
  container-type: inline-size;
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
  bottom: clamp(16px, 5cqi, 40px);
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

/* Brand on top, hero centred in the remaining space, nothing absolutely positioned */
.panel-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: clamp(24px, 8cqi, 56px) clamp(24px, 10cqi, 64px) clamp(48px, 12cqi, 88px);
  overflow-y: auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-shrink: 0;
}

.brand-logo {
  height: clamp(28px, 8cqi, 36px);
  width: auto;
  object-fit: contain;
}

.hero {
  margin-block: auto;
  padding-block: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: clamp(var(--space-4), 4cqi, var(--space-6));
  max-width: 30rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--color-text-white-90);
  align-self: flex-start;
}

.hero-heading {
  font-size: clamp(1.5rem, 9cqi, 2.625rem);
  font-weight: 700;
  color: var(--color-text-white);
  line-height: 1.2;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.hero-description {
  font-size: clamp(0.875rem, 3.6cqi, 1rem);
  font-weight: 600;
  color: var(--color-text-white-85);
  line-height: 1.6;
  text-wrap: pretty;
}

.spacer {
  display: none;
}

/* Right Panel */
.panel-right {
  flex: 1;
  display: flex;
  align-items: safe center; /* never push the top of the form off-screen on short viewports */
  justify-content: center;
  min-width: 0;
  overflow-y: auto;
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

  .role-tab {
    height: 40px;
    padding: 8px 12px;
    font-size: 12px;
  }

  .role-icon {
    width: 18px;
    height: 18px;
  }

  .login-form {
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
}

/* Tablet Portrait */
@media (min-width: 640px) and (max-width: 839px) {
  .panel-left {
    width: 40%;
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



  .panel-right {
    padding: var(--space-8);
  }
}

/* Desktop */
@media (min-width: 1025px) {
  .panel-left {
    width: 45%;
  }



}

/* ============================================
   IPHONE DUO RESPONSIVE (Foldable Devices)
   Split view optimized for ~844px+ unfolded
   ============================================ */

/* iPhone Duo - When unfolded (horizontal segments) */
@media (horizontal-viewport-segments: 2) {
  .login-wrapper {
    flex-direction: row;
  }

  .mobile-layout {
    display: none;
  }

  .panel-left {
    display: flex;
    width: 50%;
    min-height: 100vh;
  }

  .panel-right {
    width: 50%;
    padding: var(--space-10);
  }

  .form-wrapper {
    max-width: 448px;
    gap: var(--space-6);
  }



}

/* iPhone Duo - When folded (portrait segments) */
@media (vertical-viewport-segments: 2) {
  .mobile-layout {
    display: flex;
  }

  .mobile-bg {
    width: 100%;
    min-height: 35vh;
    max-height: 40vh;
  }

  .mobile-content {
    width: 100%;
    min-height: 60vh;
    padding: var(--space-4);
    padding-bottom: 32px;
  }

  .brand-heading {
    font-size: 22px;
    line-height: 1.3;
  }

  .brand-description {
    font-size: 13px;
    line-height: 1.5;
  }

  .brand-logo-container {
    width: 90px;
    height: 30px;
  }

  .brand-badge {
    padding: 4px 10px;
    font-size: 11px;
  }

  .form-card {
    margin-top: 20px;
    padding: 14px 18px;
    gap: 16px;
  }

  .role-tabs {
    padding: 5px;
  }

  .role-tab {
    height: 44px;
    padding: 10px 12px;
    font-size: 12px;
  }

  .role-icon {
    width: 18px;
    height: 18px;
  }

  .form-title-mobile {
    font-size: 16px;
  }

  .form-desc-mobile {
    font-size: 11px;
  }

  .bottom-line-container {
    bottom: 16px;
    padding: 0 14px;
  }

  .login-wrapper .panel-left,
  .login-wrapper .panel-right {
    display: none;
  }
}

/* ============================================
   FOLDABLE HORIZONTAL LAYOUT (min-width 768px - 1024px)
   Split layout for tablets and foldables unfolded
   ============================================ */

@media (min-width: 768px) and (max-width: 1024px) and (hover: hover) {
  .mobile-layout {
    display: none;
  }

  .panel-left {
    display: flex;
    width: 45%;
  }

  .panel-right {
    width: 55%;
    padding: var(--space-8);
  }

  .form-wrapper {
    max-width: 420px;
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

  .role-tabs {
    padding: 5px;
    gap: 3px;
  }

  .role-tab {
    height: 40px;
    font-size: 11px;
    gap: 4px;
    padding: 8px 6px;
  }

  .role-icon {
    width: 18px;
    height: 18px;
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

  .role-tab {
    transition: none;
  }
}

/* ============================================
   LANDSCAPE MODE OPTIMIZATION
   ============================================ */
@media (max-height: 500px) and (orientation: landscape) {
  .mobile-layout {
    flex-direction: row;
  }

  .mobile-bg {
    width: 40%;
    min-height: 100vh;
    height: 100vh;
  }

  .mobile-content {
    width: 60%;
    min-height: 100vh;
    padding: var(--space-4);
  }

  .brand-header {
    gap: var(--space-2);
    padding-top: 0;
  }

  .brand-heading {
    font-size: 18px;
    line-height: 1.3;
  }

  .brand-description {
    font-size: 11px;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .brand-badge {
    padding: 4px 8px;
    font-size: 10px;
  }

  .form-card {
    margin-top: var(--space-4);
    padding: var(--space-3) var(--space-4);
    gap: var(--space-3);
    overflow-y: auto;
    max-height: calc(100vh - 80px);
  }

  .role-tab {
    height: 40px;
    padding: 8px 12px;
    font-size: 12px;
  }

  .role-icon {
    width: 18px;
    height: 18px;
  }

  .login-form {
    gap: var(--space-3);
  }

  .form-title-mobile {
    font-size: var(--text-base);
  }

  .bottom-line-container {
    position: fixed;
    bottom: 12px;
    padding: 0 14px;
  }
}
</style>
