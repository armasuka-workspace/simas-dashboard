/**
 * useCountUp - a number that counts up from 0 to `target` once, when the component mounts (page entrance).
 * Later changes of `target` apply at once. With "reduce motion" the final value shows immediately.
 */
export interface UseCountUpOptions {
  /** ms */
  duration?: number
  /** ms before the count starts */
  delay?: number
}

export const useCountUp = (target: () => number, options: UseCountUpOptions = {}): Ref<number> => {
  const { duration = 900, delay = 0 } = options
  const value = ref(0)
  let frame = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let finished = false

  const reduced = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  onMounted(() => {
    if (reduced()) {
      value.value = target()
      finished = true
      return
    }
    timer = setTimeout(() => {
      const start = performance.now()
      const tick = (now: number) => {
        value.value = countUpValue(target(), now - start, duration)
        if (now - start < duration) frame = requestAnimationFrame(tick)
        else finished = true
      }
      frame = requestAnimationFrame(tick)
    }, delay)
  })

  watch(target, (next) => {
    if (finished) value.value = next
  })

  onBeforeUnmount(() => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
  })

  return value
}
