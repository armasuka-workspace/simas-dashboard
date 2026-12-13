/**
 * Light / dark theme of the Super Admin area.
 * The choice lives in a cookie so it survives reloads; anything other than "light" is treated as dark (the default).
 */
export type ThemeMode = 'light' | 'dark'

export interface UseTheme {
  mode: Ref<ThemeMode>
  isDark: ComputedRef<boolean>
  toggle: () => void
}

export const useTheme = (): UseTheme => {
  const mode = useCookie<ThemeMode>('simas:theme', {
    default: () => 'dark',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  })
  const isDark = computed(() => mode.value !== 'light')
  const toggle = () => {
    mode.value = isDark.value ? 'light' : 'dark'
  }

  return { mode, isDark, toggle }
}
