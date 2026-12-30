import { onMounted, onUnmounted, ref } from 'vue'

// A single animation-frame scheduler serves both navigation and contextual help.
export function useViewport() {
  const tick = ref(0)
  let frame = 0
  let observer: ResizeObserver | undefined
  function schedule() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      tick.value++
    })
  }
  onMounted(() => {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    document.addEventListener('toggle', schedule, true)
    document.addEventListener('focusin', schedule)
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(schedule)
      const main = document.querySelector('main')
      if (main) observer.observe(main)
    }
    schedule()
  })
  onUnmounted(() => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    document.removeEventListener('toggle', schedule, true)
    document.removeEventListener('focusin', schedule)
  })
  return { tick, schedule }
}
