import { onMounted, onUnmounted, ref } from 'vue'
type Entry = { date: string; subject: string }
export function useVersion(onUpdate: (version: string) => void) {
  const version = __BUILD_VERSION__,
    history = ref<Entry[]>([])
  let last = '',
    busy = false,
    timer: ReturnType<typeof setInterval> | undefined,
    controller: AbortController | undefined
  async function check() {
    if (busy || document.hidden) return
    busy = true
    controller = new AbortController()
    try {
      const response = await fetch(new URL('version.json', document.baseURI), {
        cache: 'no-store',
        signal: controller.signal,
      })
      if (!response.ok) return
      const data = await response.json()
      if (typeof data.version !== 'string' || !/^\d+\.\d+\.\d+(\.\d+)?$/.test(data.version)) return
      if (Array.isArray(data.history))
        history.value = data.history
          .filter(
            (x: unknown): x is Entry =>
              !!x &&
              typeof x === 'object' &&
              'date' in x &&
              typeof x.date === 'string' &&
              'subject' in x &&
              typeof x.subject === 'string',
          )
          .slice(0, 8)
      const newer = data.version.split('.').map(Number),
        current = version.split('.').map(Number)
      const first = Array.from(
        { length: Math.max(newer.length, current.length) },
        (_, i) => (newer[i] || 0) - (current[i] || 0),
      ).find((n) => n !== 0)
      if (first && first > 0 && last !== data.version) {
        last = data.version
        onUpdate(last)
      }
    } catch {
    } finally {
      busy = false
    }
  }
  onMounted(() => {
    void check()
    timer = setInterval(check, 60000)
    document.addEventListener('visibilitychange', check)
  })
  onUnmounted(() => {
    clearInterval(timer)
    controller?.abort()
    document.removeEventListener('visibilitychange', check)
  })
  return { version, history }
}
