import { computed, onMounted, onUnmounted, ref } from 'vue'
import { programId, programs } from '../content'
import { groups, steps } from '../steps'
import { booleanMap, isRecord, readStorage, writeStorage } from '../lib/storage'

const key = 'ready-done'
const requiredIds = groups[0].ids
const optionalIds = [
  ...steps.filter((step) => step.optional).map((step) => step.id),
  ...programs.map(programId),
]
const ids = [...requiredIds, ...optionalIds]

export function useChecklist() {
  const done = ref<Record<string, boolean>>({})
  const completed = computed(() => requiredIds.filter((id) => done.value[id]).length)
  const progress = computed(() => Math.round((completed.value / requiredIds.length) * 100))
  const nextId = computed(() => requiredIds.find((id) => !done.value[id]))
  const nextTitle = computed(() => steps.find((step) => step.id === nextId.value)?.title)
  const optionalCompleted = computed(() => optionalIds.filter((id) => done.value[id]).length)
  function sync() {
    done.value = booleanMap(readStorage(key), ids)
  }
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) sync()
  }
  function change(id: string, value: boolean) {
    if (!ids.includes(id)) return
    // Merge the latest saved data to avoid overwriting unrelated changes in another tab.
    const saved = readStorage(key)
    const latest = isRecord(saved) ? booleanMap(saved, ids) : done.value
    done.value = { ...latest, [id]: value }
    writeStorage(key, done.value)
  }
  function reset(scope: 'required' | 'optional') {
    const affected = scope === 'required' ? requiredIds : optionalIds
    const snapshot = affected.filter((id) => done.value[id] === true)
    const current = { ...done.value }
    for (const id of affected) delete current[id]
    done.value = current
    writeStorage(key, current)
    return () => {
      done.value = { ...done.value, ...Object.fromEntries(snapshot.map((id) => [id, true])) }
      writeStorage(key, done.value)
    }
  }
  onMounted(() => {
    sync()
    window.addEventListener('storage', onStorage)
  })
  onUnmounted(() => window.removeEventListener('storage', onStorage))
  return {
    done,
    completed,
    progress,
    nextId,
    nextTitle,
    optionalCompleted,
    total: requiredIds.length,
    change,
    reset,
  }
}
