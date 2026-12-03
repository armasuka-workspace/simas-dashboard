import { describe, expect, it } from 'vitest'
import { useAuth } from '~/composables/useAuth'

const fill = (auth: ReturnType<typeof useAuth>, identifier: string, password: string) => {
  auth.form.identifier = identifier
  auth.form.password = password
}

describe('useAuth.validate', () => {
  it('requires NIP/NUPTK for tenaga_pendidik (default role)', () => {
    const auth = useAuth()
    expect(auth.selectedRole.value).toBe('tenaga_pendidik')
    expect(auth.validate()).toBe(false)
    expect(auth.errors.value.identifier).toBe('NIP/NUPTK wajib diisi')
  })

  it('requires Email for admin roles', () => {
    const auth = useAuth()
    auth.setRole('admin_sekolah')
    expect(auth.validate()).toBe(false)
    expect(auth.errors.value.identifier).toBe('Email wajib diisi')
  })

  it.each([
    ['16-digit NUPTK', '1234567890123456', true],
    ['18-digit NIP', '123456789012345678', true],
    ['17 digits', '12345678901234567', false],
    ['15 digits', '123456789012345', false],
    ['letters', 'abcdefghijklmnop', false],
    ['digits with spaces inside', '1234 5678 9012 3456', false]
  ])('tenaga_pendidik identifier: %s', (_label, identifier, valid) => {
    const auth = useAuth()
    fill(auth, identifier, 'secret')
    expect(auth.validate()).toBe(valid)
    if (!valid) {
      expect(auth.errors.value.identifier).toBe('Masukkan NIP (18 digit) atau NUPTK (16 digit) yang valid')
    }
  })

  it('trims whitespace around the identifier', () => {
    const auth = useAuth()
    fill(auth, '  1234567890123456  ', 'secret')
    expect(auth.validate()).toBe(true)
  })

  it.each(['admin_sekolah', 'super_admin'] as const)('%s must use a valid email', (role) => {
    const auth = useAuth()
    auth.setRole(role)

    fill(auth, 'not-an-email', 'secret')
    expect(auth.validate()).toBe(false)
    expect(auth.errors.value.identifier).toBe('Format email tidak valid')

    fill(auth, 'admin@sekolah.sch.id', 'secret')
    expect(auth.validate()).toBe(true)
    expect(auth.errors.value).toEqual({})
  })

  it('requires a password once the identifier is valid', () => {
    const auth = useAuth()
    fill(auth, '1234567890123456', '')
    expect(auth.validate()).toBe(false)
    expect(auth.errors.value.password).toBe('Kata sandi wajib diisi')
  })

  it('clears previous errors on a successful validation', () => {
    const auth = useAuth()
    expect(auth.validate()).toBe(false)
    fill(auth, '1234567890123456', 'secret')
    expect(auth.validate()).toBe(true)
    expect(auth.errors.value).toEqual({})
  })
})

describe('useAuth state helpers', () => {
  it('isFormFilled needs a non-blank identifier and a password', () => {
    const auth = useAuth()
    expect(auth.isFormFilled.value).toBe(false)
    fill(auth, '   ', 'secret')
    expect(auth.isFormFilled.value).toBe(false)
    fill(auth, '1234567890123456', '')
    expect(auth.isFormFilled.value).toBe(false)
    fill(auth, '1234567890123456', 'secret')
    expect(auth.isFormFilled.value).toBe(true)
  })

  it('setRole switches role and resets identifier, password and errors', () => {
    const auth = useAuth()
    fill(auth, 'x', 'y')
    auth.errors.value = { identifier: 'boom' }
    auth.setRole('super_admin')
    expect(auth.selectedRole.value).toBe('super_admin')
    expect(auth.form.identifier).toBe('')
    expect(auth.form.password).toBe('')
    expect(auth.errors.value).toEqual({})
  })

  it('togglePassword flips visibility', () => {
    const auth = useAuth()
    expect(auth.showPassword.value).toBe(false)
    auth.togglePassword()
    expect(auth.showPassword.value).toBe(true)
    auth.togglePassword()
    expect(auth.showPassword.value).toBe(false)
  })
})
