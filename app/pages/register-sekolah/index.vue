<script setup lang="ts">
/**
 * Register Sekolah Page
 * URL: /register-sekolah?token=<invitation_token>
 * Design: Pixel-perfect Figma 785-16140
 */
import IconEye from '~/assets/icons/eye.svg'
import IconEyeOff from '~/assets/icons/eye-off.svg'
import IconEnvelope from '~/assets/icons/envelope.svg'
import IconXCircle from '~/assets/icons/x-circle.svg'
import IconTimer from '~/assets/icons/timer.svg'
import IconX from '~/assets/icons/x.svg'
import IconCheck from '~/assets/icons/check.svg'
import LogoSimass from '~/assets/images/green-logo.svg'

definePageMeta({ layout: false })

const {
  form,
  errors,
  invitationError,
  isValidating,
  isRegistering,
  passwordsMatch,
  canSubmit,
  clearError,
  initFromUrl,
  register: submitRegistration,
  goToLogin
} = useInvitation()

const {
  otpCode,
  error: otpError,
  isVerifying: isVerifyingOtp,
  isResending: isResendingOtp,
  formattedTime,
  isResendDisabled,
  verify,
  resend,
  startCountdown
} = useOtp(() => form.email)

// UI state
const showOtpModal = ref(false)
const showPassword = ref(false)
const showConfirm = ref(false)

const togglePassword = () => { showPassword.value = !showPassword.value }
const toggleConfirm = () => { showConfirm.value = !showConfirm.value }

// Register -> open OTP modal
const register = async () => {
  const result = await submitRegistration()
  if (result.success) {
    showOtpModal.value = true
    startCountdown()
  }
}

// Verify OTP -> go to dashboard
const verifyOtp = async () => {
  const result = await verify()
  if (result.success) {
    await navigateTo('/admin-sekolah/dashboard')
  }
}

const resendOtp = async () => {
  await resend()
}

onMounted(initFromUrl)
</script>

<template>
  <div class="page">
    <!-- ── Header ── -->
    <header class="hdr">
      <div class="hdr__inner">
        <img :src="LogoSimass" alt="SIMAS" class="hdr__logo" />
      </div>
    </header>

    <!-- ── Loading ── -->
    <div v-if="isValidating" class="state">
      <div class="state__spin"></div>
      <p class="state__msg">Memvalidasi link undangan...</p>
    </div>

    <!-- ── Error ── -->
    <div v-else-if="invitationError" class="state">
      <img :src="IconXCircle" alt="" class="state__icon" />
      <h1 class="state__title">Link Undangan Tidak Valid</h1>
      <p class="state__msg">{{ invitationError }}</p>
      <p class="state__hint">Minta link baru dari Super Admin SIMAS.</p>
      <button class="btn-primary" @click="goToLogin">Kembali ke Halaman Login</button>
    </div>

    <!-- ── Form ── -->
    <main v-else class="main">
      <!-- Page Head -->
      <div class="page-head">
        <h1 class="page-head__title">Registrasi Akun Admin Sekolah</h1>
        <p class="page-head__desc">Masukkan email aktif dan kata sandi yang akan digunakan untuk mengelola akses SIMAS sekolah.</p>
      </div>

      <!-- Card: Fields -->
      <section class="card">
        <div class="card__body">
          <!-- Nama Sekolah -->
          <div class="field">
            <label class="field__label">Nama Sekolah <span class="field__required">*</span></label>
            <div class="field__input-wrap">
              <input
                v-model="form.schoolName"
                type="text"
                placeholder="Masukkan nama sekolah"
                class="field__input"
                @input="clearError('schoolName')"
              />
            </div>
          </div>

          <!-- WhatsApp -->
          <div class="field">
            <label class="field__label">Nomor WhatsApp Aktif <span class="field__required">*</span></label>
            <div class="field__input-wrap">
              <input
                v-model="form.whatsapp"
                type="tel"
                placeholder="081234567890"
                class="field__input"
                @input="clearError('whatsapp')"
              />
            </div>
            <p v-if="errors.whatsapp" class="field__error">{{ errors.whatsapp }}</p>
          </div>

          <!-- Email -->
          <div class="field">
            <label class="field__label">Email Resmi Sekolah <span class="field__required">*</span></label>
            <div class="field__input-wrap">
              <div class="field__input-inner">
                <img :src="IconEnvelope" alt="" class="field__input-icon" />
                <input
                  v-model="form.email"
                  type="email"
                  placeholder="Masukkan email sekolah"
                  class="field__input field__input--icon"
                  @input="clearError('email')"
                />
              </div>
            </div>
          </div>

          <!-- Password fields -->
          <div class="password-group">
            <!-- Kata Sandi -->
            <div class="field">
              <label class="field__label">Kata Sandi <span class="field__required">*</span></label>
              <div class="field__input-wrap">
                <div class="field__input-inner">
                  <input
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="Masukkan kata sandi minimal 8 karakter"
                    class="field__input field__input--password"
                    @input="clearError('password')"
                  />
                  <button type="button" class="field__toggle" @click="togglePassword">
                    <img :src="showPassword ? IconEyeOff : IconEye" alt="" class="field__toggle-icon" />
                  </button>
                </div>
              </div>
              <p v-if="errors.password" class="field__error">{{ errors.password }}</p>
              <div v-else class="field__spacer"></div>
            </div>

            <!-- Konfirmasi Sandi -->
            <div class="field">
              <label class="field__label">Konfirmasi Kata Sandi <span class="field__required">*</span></label>
              <div class="field__input-wrap">
                <div class="field__input-inner">
                  <input
                    v-model="form.confirmPassword"
                    :type="showConfirm ? 'text' : 'password'"
                    placeholder="Masukkan konfirmasi sandi"
                    class="field__input field__input--password"
                    @input="clearError('confirmPassword')"
                  />
                  <button type="button" class="field__toggle" @click="toggleConfirm">
                    <img :src="showConfirm ? IconEyeOff : IconEye" alt="" class="field__toggle-icon" />
                  </button>
                </div>
              </div>
              <p v-if="errors.confirmPassword" class="field__error">{{ errors.confirmPassword }}</p>
              <p v-else-if="form.confirmPassword && passwordsMatch" class="field__success">Sandi cocok dan terverifikasi identik</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Card: Terms + Tombol -->
      <section class="card">
        <div class="card__body">
          <!-- General Error -->
          <p v-if="errors.general" class="general-error">{{ errors.general }}</p>

          <!-- Checkboxes -->
          <div class="checkboxes">
            <label class="checkbox">
              <input v-model="form.agreeTerms" type="checkbox" class="checkbox__input" />
              <div class="checkbox__box">
                <img v-if="form.agreeTerms" :src="IconCheck" alt="" class="checkbox__check" />
              </div>
              <span class="checkbox__text">Saya menyatakan dengan sungguh-sungguh bahwa saya adalah perwakilan resmi yang didelegasikan untuk mengelola sistem SIMAS.</span>
            </label>
            <label class="checkbox">
              <input v-model="form.agreePrivacy" type="checkbox" class="checkbox__input" />
              <div class="checkbox__box">
                <img v-if="form.agreePrivacy" :src="IconCheck" alt="" class="checkbox__check" />
              </div>
              <span class="checkbox__text">Menyetujui Syarat & Ketentuan Layanan serta Kebijakan Perlindungan Informasi SIMAS.</span>
            </label>
          </div>

          <!-- Actions -->
          <div class="actions">
            <button
              class="btn-submit"
              :class="{ 'btn-submit--disabled': !canSubmit || isRegistering }"
              :disabled="!canSubmit || isRegistering"
              @click="register"
            >
              {{ isRegistering ? 'Memproses...' : 'Lanjut Verifikasi OTP' }}
            </button>
          </div>
        </div>
      </section>

      <!-- Link Masuk -->
      <div class="login-link">
        <span class="login-link__text">Sudah punya akun?</span>
        <button class="login-link__btn" @click="goToLogin">Masuk</button>
      </div>
    </main>

    <!-- ── OTP Modal ── -->
    <div v-if="showOtpModal" class="modal-overlay" @click.self="showOtpModal = false">
      <div class="modal">
        <div class="modal__header">
          <h2 class="modal__title">Verifikasi OTP</h2>
          <button class="modal__close" @click="showOtpModal = false">
            <img :src="IconX" alt="" class="modal__close-icon" />
          </button>
        </div>
        <div class="modal__body">
          <p class="modal__desc">
            Kami telah mengirimkan kode OTP ke email<br />
            <strong>{{ form.email }}</strong>
          </p>

          <!-- OTP Input -->
          <div class="otp-input-wrap">
            <input
              v-model="otpCode"
              type="text"
              maxlength="6"
              placeholder="_ _ _ _ _ _"
              class="otp-input"
              @input="otpError = null"
            />
          </div>

          <!-- Error -->
          <p v-if="otpError" class="otp-error">{{ otpError }}</p>

          <!-- Timer -->
          <div class="otp-timer">
            <img :src="IconTimer" alt="" class="otp-timer__icon" />
            <span class="otp-timer__text">Kode berlaku selama {{ formattedTime }}</span>
          </div>

          <!-- Actions -->
          <div class="otp-actions">
            <button
              class="otp-btn otp-btn--primary"
              :disabled="otpCode.length !== 6 || isVerifyingOtp"
              @click="verifyOtp"
            >
              {{ isVerifyingOtp ? 'Memverifikasi...' : 'Verifikasi' }}
            </button>
            <button
              class="otp-btn otp-btn--secondary"
              :disabled="isResendDisabled || isResendingOtp"
              @click="resendOtp"
            >
              {{ isResendingOtp ? 'Mengirim...' : 'Kirim Ulang' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ══════════════════════════════════════════════════════════════
   Page Layout
   ══════════════════════════════════════════════════════════════ */
.page {
  min-height: 100vh;
  background: #f3f7f8;
}

/* ══════════════════════════════════════════════════════════════
   Header
   ══════════════════════════════════════════════════════════════ */
.hdr {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 80px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 8px 32px rgba(0, 107, 78, 0.08);
  z-index: 100;
}

.hdr__inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 51px;
  height: 100%;
  display: flex;
  align-items: center;
}

.hdr__logo {
  height: 42px;
  width: 126px;
}

/* ══════════════════════════════════════════════════════════════
   Main Content
   ══════════════════════════════════════════════════════════════ */
.main {
  padding-top: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 50px;
  gap: 32px;
}

/* ══════════════════════════════════════════════════════════════
   Page Head
   ══════════════════════════════════════════════════════════════ */
.page-head {
  width: 100%;
  max-width: 672px;
  padding-top: 40px;
  text-align: center;
}

.page-head__title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 36px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 8px;
  line-height: 40px;
}

.page-head__desc {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #475569;
  line-height: 24px;
}

/* ══════════════════════════════════════════════════════════════
   Card
   ══════════════════════════════════════════════════════════════ */
.card {
  width: 100%;
  max-width: 672px;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.card__body {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ══════════════════════════════════════════════════════════════
   Field
   ══════════════════════════════════════════════════════════════ */
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field__label {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #4f625f;
}

.field__required {
  color: #ba1a1a;
  margin-left: 2px;
}

.field__input-wrap {
  position: relative;
}

.field__input-inner {
  position: relative;
  display: flex;
  align-items: center;
}

.field__input {
  width: 100%;
  height: 46px;
  padding: 13px 14px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  color: #131b2e;
  background: #ffffff;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  outline: none;
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
  transition: border-color 0.15s;
}

.field__input::placeholder {
  color: #a1a1aa;
}

.field__input:focus {
  border-color: #049787;
}

.field__input--icon {
  padding-left: 44px;
}

.field__input--password {
  padding-right: 46px;
}

.field__input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #4f625f;
  pointer-events: none;
}

.field__toggle {
  position: absolute;
  right: 0;
  top: 0;
  height: 46px;
  padding: 0 14px;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.field__toggle-icon {
  width: 16px;
  height: 16px;
  color: #a1a1aa;
}

.field__spacer {
  height: 16px;
}

.field__error {
  font-size: 12px;
  color: #d64545;
}

.field__success {
  font-size: 14px;
  color: #049787;
}

/* ══════════════════════════════════════════════════════════════
   Password Group
   ══════════════════════════════════════════════════════════════ */
.password-group {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ══════════════════════════════════════════════════════════════
   General Error
   ══════════════════════════════════════════════════════════════ */
.general-error {
  font-size: 14px;
  color: #d64545;
  padding: 12px;
  background: #fef2f2;
  border-radius: 8px;
}

/* ══════════════════════════════════════════════════════════════
   Checkboxes
   ══════════════════════════════════════════════════════════════ */
.checkboxes {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.checkbox {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
}

.checkbox__input {
  display: none;
}

.checkbox__box {
  width: 16px;
  height: 16px;
  min-width: 16px;
  border: 1px solid #d4d4d8;
  border-radius: 6px;
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  transition: background 0.15s, border-color 0.15s;
}

.checkbox__check {
  width: 10px;
  height: 10px;
}

.checkbox__input:checked ~ .checkbox__box {
  background: #049787;
  border-color: #049787;
}

.checkbox__text {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #4f625f;
  line-height: 20px;
}

/* ══════════════════════════════════════════════════════════════
   Actions
   ══════════════════════════════════════════════════════════════ */
.actions {
  border-top: 1px solid #d4d4d8;
  padding-top: 17px;
  display: flex;
  justify-content: flex-end;
}

.btn-submit {
  min-width: 218px;
  height: 40px;
  padding: 0 12px;
  background: #e1e1e2;
  color: #a1a1aa;
  border: none;
  border-radius: 12px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: not-allowed;
  opacity: 0.5;
  transition: background 0.15s, color 0.15s;
}

.btn-submit:not(.btn-submit--disabled) {
  background: #049787;
  color: #ffffff;
  cursor: pointer;
  opacity: 1;
}

.btn-submit:not(.btn-submit--disabled):hover {
  background: #038570;
}

/* ══════════════════════════════════════════════════════════════
   Login Link
   ══════════════════════════════════════════════════════════════ */
.login-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding-top: 8px;
}

.login-link__text {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  color: #4f625f;
}

.login-link__btn {
  background: none;
  border: none;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #049787;
  cursor: pointer;
}

.login-link__btn:hover {
  text-decoration: underline;
}

/* ══════════════════════════════════════════════════════════════
   State (Loading/Error/Success)
   ══════════════════════════════════════════════════════════════ */
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-top: 200px;
  gap: 16px;
}

.state__spin {
  width: 40px;
  height: 40px;
  border: 3px solid #d4d4d8;
  border-top-color: #049787;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.state__icon {
  width: 64px;
  height: 64px;
}

.state__title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 36px;
  font-weight: 800;
  color: #0f172a;
}

.state__msg {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 16px;
  color: #4f625f;
  line-height: 24px;
}

.state__hint {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  color: #a1a1aa;
}

/* ══════════════════════════════════════════════════════════════
   Primary Button (State)
   ══════════════════════════════════════════════════════════════ */
.btn-primary {
  height: 40px;
  padding: 0 32px;
  background: #049787;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-primary:hover {
  background: #038570;
}

/* ══════════════════════════════════════════════════════════════
   Modal
   ══════════════════════════════════════════════════════════════ */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.modal {
  background: #ffffff;
  border-radius: 16px;
  width: 100%;
  max-width: 400px;
  margin: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal__title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
}

.modal__close {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal__close-icon {
  width: 20px;
  height: 20px;
  color: #6b7280;
}

.modal__body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal__desc {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  color: #4f625f;
  line-height: 20px;
  text-align: center;
}

.modal__desc strong {
  color: #131b2e;
}

/* ══════════════════════════════════════════════════════════════
   OTP
   ══════════════════════════════════════════════════════════════ */
.otp-input-wrap {
  display: flex;
  justify-content: center;
}

.otp-input {
  width: 100%;
  max-width: 200px;
  height: 48px;
  text-align: center;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 8px;
  color: #131b2e;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.otp-input:focus {
  border-color: #049787;
  box-shadow: 0 0 0 3px rgba(4, 151, 135, 0.1);
}

.otp-error {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  color: #d64545;
  text-align: center;
}

.otp-timer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.otp-timer__icon {
  width: 14px;
  height: 14px;
  color: #a1a1aa;
}

.otp-timer__text {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 12px;
  color: #a1a1aa;
}

/* ══════════════════════════════════════════════════════════════
   OTP Actions
   ══════════════════════════════════════════════════════════════ */
.otp-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.otp-btn {
  width: 100%;
  height: 40px;
  border-radius: 12px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.otp-btn--primary {
  background: #049787;
  color: #ffffff;
  border: none;
}

.otp-btn--primary:disabled {
  background: #e1e1e2;
  color: #a1a1aa;
  cursor: not-allowed;
}

.otp-btn--primary:not(:disabled):hover {
  background: #038570;
}

.otp-btn--secondary {
  background: transparent;
  color: #049787;
  border: 1px solid #049787;
}

.otp-btn--secondary:disabled {
  color: #a1a1aa;
  border-color: #d4d4d8;
  cursor: not-allowed;
}

.otp-btn--secondary:not(:disabled):hover {
  background: rgba(4, 151, 135, 0.05);
}
</style>
