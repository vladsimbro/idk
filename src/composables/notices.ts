import { ref, readonly } from 'vue'
type Notice = { id: number; title: string; message: string; kind: 'normal' | 'update'; version?: string }
export function useNotices() {
  const queue = ref<Notice[]>([])
  let id = 0,
    timer: ReturnType<typeof setTimeout> | undefined
  function next() {
    if (timer) clearTimeout(timer)
    timer = undefined
    if (queue.value[0]?.kind === 'normal') timer = setTimeout(dismiss, 3200)
  }
  function dismiss() {
    queue.value.shift()
    next()
  }
  function push(title: string, message: string) {
    const wasNormal = queue.value[0]?.kind === 'normal'
    if (queue.value.filter((x) => x.kind === 'normal').length >= 8) return
    const notice: Notice = { id: ++id, title, message, kind: 'normal' }
    const index = queue.value.findIndex((x) => x.kind === 'update')
    if (index < 0) queue.value.push(notice)
    else queue.value.splice(index, 0, notice)
    if (!wasNormal) next()
  }
  function update(version: string) {
    if (queue.value.some((x) => x.kind === 'update' && x.version === version)) return
    const wasNormal = queue.value[0]?.kind === 'normal'
    queue.value = queue.value.filter((x) => x.kind !== 'update')
    queue.value.push({
      id: ++id,
      title: 'Доступно обновление сайта',
      message: 'Доступна версия ' + version,
      kind: 'update',
      version,
    })
    if (!wasNormal) next()
  }
  function clear() {
    if (timer) clearTimeout(timer)
    queue.value = []
  }
  return { queue: readonly(queue), push, update, dismiss, clear }
}
export type Notify = (title: string, message: string) => void
