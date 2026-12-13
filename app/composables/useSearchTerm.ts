/**
 * useSearchTerm - the term a search actually runs with: the trimmed input, settled for `delay` ms,
 * and empty until it has `minLength` characters (so "sd" does not pull every school).
 * Every search box uses this, so a backend search can `watch(term, ...)` and hit the API once per pause.
 */
export interface UseSearchTermOptions {
  /** ms */
  delay?: number
  minLength?: number
}

export interface UseSearchTerm {
  /** '' while too short; otherwise the input as of the last pause */
  term: Readonly<Ref<string>>
  /** The input is non-empty but shorter than `minLength` */
  tooShort: ComputedRef<boolean>
  /** Apply the current input now (Enter) */
  flush: () => void
}

export const SEARCH_MIN_LENGTH = 3

export const useSearchTerm = (input: Ref<string>, options: UseSearchTermOptions = {}): UseSearchTerm => {
  const { delay = 400, minLength = SEARCH_MIN_LENGTH } = options
  const term = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  const settle = () => {
    clearTimeout(timer)
    const q = input.value.trim()
    term.value = q.length >= minLength ? q : ''
  }

  watch(input, () => {
    clearTimeout(timer)
    if (input.value.trim().length < minLength) settle()
    else timer = setTimeout(settle, delay)
  })
  onScopeDispose(() => clearTimeout(timer))

  const tooShort = computed(() => {
    const length = input.value.trim().length
    return length > 0 && length < minLength
  })

  return { term: readonly(term), tooShort, flush: settle }
}
