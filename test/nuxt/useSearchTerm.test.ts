import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useSearchTerm } from '~/composables/useSearchTerm'

const setup = () => {
  const input = ref('')
  const scope = effectScope()
  const search = scope.run(() => useSearchTerm(input, { delay: 300 }))!
  return { input, search, scope }
}

describe('useSearchTerm', () => {
  afterEach(() => vi.useRealTimers())

  it('ignores input shorter than 3 characters', async () => {
    vi.useFakeTimers()
    const { input, search } = setup()
    input.value = 'sd'
    await nextTick()
    vi.advanceTimersByTime(1000)
    expect(search.term.value).toBe('')
    expect(search.tooShort.value).toBe(true)
  })

  it('applies the term once typing pauses', async () => {
    vi.useFakeTimers()
    const { input, search } = setup()
    input.value = 'sdn'
    await nextTick()
    input.value = 'sdn 1 '
    await nextTick()
    vi.advanceTimersByTime(299)
    expect(search.term.value).toBe('')
    vi.advanceTimersByTime(1)
    expect(search.term.value).toBe('sdn 1')
  })

  it('flush applies at once and clearing empties at once', async () => {
    vi.useFakeTimers()
    const { input, search } = setup()
    input.value = 'smp negeri'
    await nextTick()
    search.flush()
    expect(search.term.value).toBe('smp negeri')
    input.value = ''
    await nextTick()
    expect(search.term.value).toBe('')
    expect(search.tooShort.value).toBe(false)
  })
})
