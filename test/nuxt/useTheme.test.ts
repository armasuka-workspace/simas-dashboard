import { describe, expect, it } from 'vitest'
import type { ThemeMode } from '~/composables/useTheme'
import { useTheme } from '~/composables/useTheme'

describe('useTheme', () => {
  it('toggles between dark and light', () => {
    const theme = useTheme()
    theme.mode.value = 'dark'
    expect(theme.isDark.value).toBe(true)

    theme.toggle()
    expect(theme.mode.value).toBe('light')
    expect(theme.isDark.value).toBe(false)

    theme.toggle()
    expect(theme.mode.value).toBe('dark')
    expect(theme.isDark.value).toBe(true)
  })

  it('treats anything other than "light" as dark (empty or tampered cookie)', () => {
    const theme = useTheme()
    for (const value of ['', 'purple']) {
      theme.mode.value = value as ThemeMode
      expect(theme.isDark.value).toBe(true)
    }
    theme.mode.value = 'light'
    expect(theme.isDark.value).toBe(false)
  })
})
