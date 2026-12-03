<script setup lang="ts">
/**
 * Update Password Page
 * For force password update flow after first login or password reset
 */
import IconEye from '~/assets/icons/eye.svg'
import IconEyeOff from '~/assets/icons/eye-off.svg'

definePageMeta({ layout: false })

const route = useRoute()

// Get temp token from query param
const tempToken = computed(() => route.query.token as string || '')

// Composables
const { isLoading, updatePassword } = useAuth()

// Form state
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// Errors
const errors = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Toast
interface Toast {
  show: boolean
  type: 'success' | 'error' | 'info'
  message: string
}
const toast = reactive<Toast>({ show: false, type: 'info', message: '' })

// Validation
const validatePassword = (password: string): string => {
  if (!password) {
    return 'Kata sandi wajib diisi'
  }
  if (password.length < 8 || password.length > 16) {
    return 'Kata sandi harus 8-16 karakter'
  }
  if (!/[A-Z]/.test(password)) {
    return 'Kata sandi harus mengandung huruf besar'
  }
  if (!/[a-z]/.test(password)) {
    return 'Kata sandi harus mengandung huruf kecil'
  }
  if (!/\d/.test(password)) {
    return 'Kata sandi harus mengandung angka'
  }
  if (!/[!@#$%&*]/.test(password)) {
    return 'Kata sandi harus mengandung simbol (!@#$%&*)'
  }
  return ''
}

const validate = (): boolean => {
  errors.oldPassword = oldPassword.value ? '' : 'Kata sandi lama wajib diisi'
  errors.newPassword = validatePassword(newPassword.value)
  errors.confirmPassword = confirmPassword.value !== newPassword.value
    ? 'Konfirmasi kata sandi tidak cocok'
    : ''

  return !errors.oldPassword && !errors.newPassword && !errors.confirmPassword
}

// Actions
const togglePassword = (field: 'old' | 'new' | 'confirm') => {
  switch (field) {
    case 'old':
      showOldPassword.value = !showOldPassword.value
      break
    case 'new':
      showNewPassword.value = !showNewPassword.value
      break
    case 'confirm':
      showConfirmPassword.value = !showConfirmPassword.value
      break
  }
}

const showToast = (type: Toast['type'], message: string) => {
  toast.show = true
  toast.type = type
  toast.message = message
  setTimeout(() => { toast.show = false }, 5000)
}

const handleSubmit = async () => {
  if (!tempToken.value) {
    showToast('error', 'Token tidak valid. Silakan login ulang.')
    return
  }

  if (!validate()) {
    return
  }

  const result = await updatePassword(
    tempToken.value,
    oldPassword.value,
    newPassword.value,
    confirmPassword.value
  )

  if (result.success) {
    showToast('success', 'Kata sandi berhasil diperbarui!')
  } else {
    showToast('error', result.error || 'Terjadi kesalahan')
  }
}

// Redirect if no token
if (!tempToken.value) {
  navigateTo('/auth/login')
}
</script>

<template>
  <div class="update-password-wrapper">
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

    <div class="update-password-container">
      <!-- Header -->
      <div class="header">
        <div class="brand">
          <img src="~/assets/images/Logo.png" alt="SIMAS" class="brand-logo" />
        </div>
      </div>

      <!-- Form Card -->
      <div class="form-card">
        <div class="form-header">
          <div class="icon-wrapper">
            <img src="~/assets/icons/shield.svg" alt="" class="header-icon" />
          </div>
          <h1 class="form-title">Perbarui Kata Sandi</h1>
          <p class="form-description">
            Kata sandi Anda perlu diperbarui. Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol.
          </p>
        </div>

        <!-- Password Requirements -->
        <div class="requirements">
          <p class="requirements-title">Kata sandi harus mengandung:</p>
          <ul class="requirements-list">
            <li>8-16 karakter</li>
            <li>Huruf besar (A-Z)</li>
            <li>Huruf kecil (a-z)</li>
            <li>Angka (0-9)</li>
            <li>Simbol (!@#$%&amp;*)</li>
          </ul>
        </div>

        <!-- Form -->
        <form class="form" @submit.prevent="handleSubmit">
          <!-- Old Password -->
          <div class="field">
            <label class="field-label">Kata Sandi Lama <span class="required">*</span></label>
            <div class="input-wrapper" :class="{ error: errors.oldPassword }">
              <input
                v-model="oldPassword"
                :type="showOldPassword ? 'text' : 'password'"
                placeholder="Masukkan kata sandi lama"
                class="input"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="toggle-btn"
                @click="togglePassword('old')"
              >
                <img
                  :src="showOldPassword ? IconEyeOff : IconEye"
                  alt=""
                  class="toggle-icon"
                />
              </button>
            </div>
            <p v-if="errors.oldPassword" class="field-error">{{ errors.oldPassword }}</p>
          </div>

          <!-- New Password -->
          <div class="field">
            <label class="field-label">Kata Sandi Baru <span class="required">*</span></label>
            <div class="input-wrapper" :class="{ error: errors.newPassword }">
              <input
                v-model="newPassword"
                :type="showNewPassword ? 'text' : 'password'"
                placeholder="Masukkan kata sandi baru"
                class="input"
                autocomplete="new-password"
              />
              <button
                type="button"
                class="toggle-btn"
                @click="togglePassword('new')"
              >
                <img
                  :src="showNewPassword ? IconEyeOff : IconEye"
                  alt=""
                  class="toggle-icon"
                />
              </button>
            </div>
            <p v-if="errors.newPassword" class="field-error">{{ errors.newPassword }}</p>
          </div>

          <!-- Confirm Password -->
          <div class="field">
            <label class="field-label">Konfirmasi Kata Sandi Baru <span class="required">*</span></label>
            <div class="input-wrapper" :class="{ error: errors.confirmPassword }">
              <input
                v-model="confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="Ulangi kata sandi baru"
                class="input"
                autocomplete="new-password"
              />
              <button
                type="button"
                class="toggle-btn"
                @click="togglePassword('confirm')"
              >
                <img
                  :src="showConfirmPassword ? IconEyeOff : IconEye"
                  alt=""
                  class="toggle-icon"
                />
              </button>
            </div>
            <p v-if="errors.confirmPassword" class="field-error">{{ errors.confirmPassword }}</p>
          </div>

          <UiButton
            type="submit"
            :loading="isLoading"
            :filled="true"
            class="submit-btn"
          >
            Perbarui Kata Sandi
          </UiButton>
        </form>

        <!-- Back to Login -->
        <div class="back-link">
          <a href="/auth/login" class="link">
            Kembali ke Halaman Login
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Page wrapper */
.update-password-wrapper {
  min-height: 100vh;
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6);
}

/* Toast */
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

/* Container */
.update-password-container {
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* Header */
.header {
  display: flex;
  justify-content: center;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.brand-logo {
  height: 30px;
  width: auto;
  object-fit: contain;
}

/* Form Card */
.form-card {
  background: var(--color-bg-card);
  border-radius: var(--radius-xl);
  padding: var(--space-8);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
}

/* Form Header */
.form-header {
  text-align: center;
  margin-bottom: var(--space-6);
}

.icon-wrapper {
  width: 64px;
  height: 64px;
  margin: 0 auto var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
  border-radius: var(--radius-full);
}

.header-icon {
  width: 32px;
  height: 32px;
  color: var(--color-primary);
}

.form-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-extrabold);
  color: var(--color-heading);
  margin-bottom: var(--space-2);
}

.form-description {
  font-size: var(--text-sm);
  color: var(--color-text);
  line-height: var(--leading-relaxed);
}

/* Requirements */
.requirements {
  background: var(--color-bg);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  margin-bottom: var(--space-6);
}

.requirements-title {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin-bottom: var(--space-2);
}

.requirements-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-1);
  list-style: none;
  padding: 0;
  margin: 0;
}

.requirements-list li {
  font-size: var(--text-xs);
  color: var(--color-text-light);
  position: relative;
  padding-left: var(--space-4);
}

.requirements-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-text-light);
}

/* Form */
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.field-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.required {
  color: var(--color-error);
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border, #d4d4d8);
  border-radius: var(--radius-md);
  padding: 0 var(--space-3);
  height: 44px;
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
  height: 100%;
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
  padding: var(--space-2);
  background: none;
  border: none;
  cursor: pointer;
}

.toggle-icon {
  width: 18px;
  height: 18px;
  opacity: 0.6;
}

.field-error {
  font-size: var(--text-xs);
  color: var(--color-error);
  margin: 0;
}

/* Submit Button */
.submit-btn {
  width: 100%;
  height: 44px;
  margin-top: var(--space-2);
}

/* Back Link */
.back-link {
  text-align: center;
  margin-top: var(--space-4);
}

.link {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-primary);
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 480px) {
  .update-password-wrapper {
    padding: var(--space-4);
    align-items: flex-start;
    padding-top: var(--space-8);
  }

  .form-card {
    padding: var(--space-6);
  }

  .requirements-list {
    grid-template-columns: 1fr;
  }
}
</style>
