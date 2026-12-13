import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h } from 'vue'
import { useCountUp } from '~/composables/useCountUp'

const Probe = defineComponent({
  props: { target: { type: Number, required: true } },
  setup(props) {
    const shown = useCountUp(() => props.target, { duration: 100 })
    return () => h('span', String(shown.value))
  }
})

const reduceMotion = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }))

describe('useCountUp', () => {
  it('shows the final value at once with reduced motion', async () => {
    reduceMotion(true)
    const wrapper = await mountSuspended(Probe, { props: { target: 1234 } })
    expect(wrapper.text()).toBe('1234')
    vi.unstubAllGlobals()
  })

  it('starts at 0 and lands exactly on the target', async () => {
    reduceMotion(false)
    const wrapper = await mountSuspended(Probe, { props: { target: 500 } })
    expect(wrapper.text()).toBe('0')
    await vi.waitFor(() => expect(wrapper.text()).toBe('500'), { timeout: 1000 })
    vi.unstubAllGlobals()
  })
})
