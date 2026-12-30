import { ref, readonly } from 'vue'

type Notice = { id: number; title: string; message: string; undo?: () => void }
export function useNotices() {
  const notice = ref<Notice>()
  const updateVersion = ref('')
  let id = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let dismissedVersion = ''
  function dismiss() {
    clearTimeout(timer)
    notice.value = undefined
  }
  function push(title: string, message: string, undo?: () => void) {
    // Never queue dozens of stale success messages. An undo stays available until dismissed/used.
    if (notice.value?.undo && !undo) return
    clearTimeout(timer)
    notice.value = { id: ++id, title, message, undo }
    if (!undo) timer = setTimeout(dismiss, 3500)
  }
  function undo() {
    const action = notice.value?.undo
    dismiss()
    action?.()
    push('Действие отменено', 'Отметки восстановлены.')
  }
  function update(version: string) {
    if (version !== dismissedVersion) updateVersion.value = version
  }
  function dismissUpdate() {
    dismissedVersion = updateVersion.value
    updateVersion.value = ''
  }
  return {
    notice: readonly(notice),
    updateVersion: readonly(updateVersion),
    push,
    undo,
    update,
    dismiss,
    dismissUpdate,
    clear: dismiss,
  }
}
export type Notify = (title: string, message: string) => void
