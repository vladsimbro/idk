import { onMounted, onUnmounted, ref } from 'vue'
import { isRecord } from '../lib/storage'
export type ReleaseEntry = { date: string; subject: string }
const versionPattern = /^\d{1,9}\.\d{1,9}\.\d{1,9}(\.\d{1,9})?$/
export function isNewer(candidate: string, current: string) {
  if (!versionPattern.test(candidate) || !versionPattern.test(current)) return false
  const a = candidate.split('.').map(Number)
  const b = current.split('.').map(Number)
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const delta = (a[i] ?? 0) - (b[i] ?? 0)
    if (delta) return delta > 0
  }
  return false
}
export function useVersion(onUpdate: (version: string) => void) {
  const version = __BUILD_VERSION__
  const history = ref<ReleaseEntry[]>([])
  let last = ''
  let busy = false
  let timer: ReturnType<typeof setInterval> | undefined
  let controller: AbortController | undefined
  async function check() {
    if (busy || document.hidden) return
    busy = true
    const request = new AbortController()
    controller = request
    const timeout = setTimeout(() => request.abort(), 8000)
    try {
      const response = await fetch(new URL('version.json', document.baseURI), {
        cache: 'no-store',
        signal: request.signal,
      })
      if (!response.ok) return
      const data: unknown = await response.json()
      if (!isRecord(data) || typeof data.version !== 'string' || !versionPattern.test(data.version)) return
      if (Array.isArray(data.history))
        history.value = data.history
          .filter(
            (entry): entry is ReleaseEntry =>
              isRecord(entry) &&
              typeof entry.date === 'string' &&
              /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
              typeof entry.subject === 'string' &&
              entry.subject.length <= 300,
          )
          .slice(0, 8)
      if (isNewer(data.version, version) && data.version !== last) {
        last = data.version
        onUpdate(last)
      }
    } catch {
      /* Retry on the next interval or on returning to the tab. */
    } finally {
      clearTimeout(timeout)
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
