import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { useInvitation } from '~/composables/useInvitation'

const PASSWORD_HINT = '8-16 karakter, huruf besar & kecil, angka, dan karakter (!@#$%&*)'
const WHATSAPP_HINT = 'Gunakan format 08xx (10-13 digit) atau +62xx'

/** Fills every field with valid values; individual tests then break one field. */
const fillValid = (inv: ReturnType<typeof useInvitation>) => {
  inv.form.schoolName = 'SMA Negeri 1'
  inv.form.whatsapp = '081234567890'
  inv.form.email = 'admin@sekolah.sch.id'
  inv.form.password = 'Passw0rd!'
  inv.form.confirmPassword = 'Passw0rd!'
  inv.form.agreeTerms = true
  inv.form.agreePrivacy = true
}

describe('useInvitation.canSubmit', () => {
  it('is false for an empty form and true for a fully valid one', () => {
    const inv = useInvitation()
    expect(inv.canSubmit.value).toBe(false)
    fillValid(inv)
    expect(inv.canSubmit.value).toBe(true)
  })

  it('needs both agreements', () => {
    const inv = useInvitation()
    fillValid(inv)
    inv.form.agreeTerms = false
    expect(inv.canSubmit.value).toBe(false)
    inv.form.agreeTerms = true
    inv.form.agreePrivacy = false
    expect(inv.canSubmit.value).toBe(false)
  })

  it('needs a non-blank school name and email', () => {
    const inv = useInvitation()
    fillValid(inv)
    inv.form.schoolName = '   '
    expect(inv.canSubmit.value).toBe(false)
    inv.form.schoolName = 'SMA Negeri 1'
    inv.form.email = ''
    expect(inv.canSubmit.value).toBe(false)
  })
})

describe('useInvitation password rule (8-16, lower, upper, digit, special !@#$%&*)', () => {
  it.each([
    ['valid', 'Passw0rd!', true],
    ['valid at 16 chars', 'Abcdefgh1234567!', true],
    ['too short (7)', 'Pa0rd!x', false],
    ['too long (17)', 'Abcdefgh12345678!', false],
    ['no uppercase', 'passw0rd!', false],
    ['no lowercase', 'PASSW0RD!', false],
    ['no digit', 'Password!', false],
    ['no special character', 'Passw0rdd', false],
    ['special character outside the allowed set', 'Passw0rd?', false]
  ])('%s', (_label, password, strong) => {
    const inv = useInvitation()
    fillValid(inv)
    inv.form.password = password
    inv.form.confirmPassword = password
    expect(inv.canSubmit.value).toBe(strong)
  })

  it('sets and clears the password error while typing', async () => {
    const inv = useInvitation()
    inv.form.password = 'weak'
    await nextTick()
    expect(inv.errors.password).toBe(PASSWORD_HINT)
    inv.form.password = 'Passw0rd!'
    await nextTick()
    expect(inv.errors.password).toBe('')
    inv.form.password = ''
    await nextTick()
    expect(inv.errors.password).toBe('')
  })
})

describe('useInvitation WhatsApp rule (08xx 10-13 digits or +62xx)', () => {
  it.each([
    ['08 + 8 digits (10 total)', '0812345678', true],
    ['08 + 11 digits (13 total)', '0812345678901', true],
    ['+62 + 9 digits', '+62812345678', true],
    ['+62 + 12 digits', '+62812345678901', true],
    ['+62 + 13 digits', '+628123456789012', false],
    ['spaces and dashes are ignored', '0812-3456 7890', true],
    ['too short', '081234567', false],
    ['too long', '08123456789012', false],
    ['62 without plus', '62812345678', false],
    ['not Indonesian prefix', '0912345678901', false],
    ['letters', '08abcdefghij', false]
  ])('%s', (_label, whatsapp, valid) => {
    const inv = useInvitation()
    fillValid(inv)
    inv.form.whatsapp = whatsapp
    expect(inv.canSubmit.value).toBe(valid)
  })

  it('sets and clears the WhatsApp error while typing', async () => {
    const inv = useInvitation()
    inv.form.whatsapp = '123'
    await nextTick()
    expect(inv.errors.whatsapp).toBe(WHATSAPP_HINT)
    inv.form.whatsapp = '081234567890'
    await nextTick()
    expect(inv.errors.whatsapp).toBe('')
  })
})

describe('useInvitation.passwordsMatch / register / clearError', () => {
  it('requires equal, non-empty confirmation', () => {
    const inv = useInvitation()
    expect(inv.passwordsMatch.value).toBe(false)
    inv.form.password = 'Passw0rd!'
    inv.form.confirmPassword = 'Passw0rd?'
    expect(inv.passwordsMatch.value).toBe(false)
    inv.form.confirmPassword = 'Passw0rd!'
    expect(inv.passwordsMatch.value).toBe(true)
  })

  it('register() refuses to call the API while the form is invalid', async () => {
    const inv = useInvitation()
    await expect(inv.register()).resolves.toEqual({ success: false, error: 'Validasi gagal' })
    expect(inv.isRegistering.value).toBe(false)
  })

  it('clearError resets a single field', () => {
    const inv = useInvitation()
    inv.errors.general = 'boom'
    inv.errors.email = 'bad'
    inv.clearError('general')
    expect(inv.errors.general).toBe('')
    expect(inv.errors.email).toBe('bad')
  })
})
