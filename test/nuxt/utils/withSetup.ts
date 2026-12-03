import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'

/**
 * Runs a composable inside a mounted component so lifecycle hooks
 * (e.g. `onUnmounted`) have an active instance.
 */
export function withSetup<T>(composable: () => T) {
  let result!: T
  const wrapper = mount(defineComponent({
    setup() {
      result = composable()
      return () => h('div')
    }
  }))
  return { result, unmount: () => wrapper.unmount() }
}
