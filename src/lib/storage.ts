export function readStorage(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

export function writeStorage(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function booleanMap(value: unknown, ids: readonly string[]): Record<string, boolean> {
  if (!isRecord(value)) return {}
  return Object.fromEntries(
    ids.filter((id) => Object.hasOwn(value, id) && value[id] === true).map((id) => [id, true]),
  )
}

export const guideKey = 'first-boot-guide-v1'
export function readGuidePreferences(value: unknown = readStorage(guideKey)) {
  const saved = isRecord(value) ? value : {}
  const allowed = new Set(['hardware', 'commands', 'tips', 'rows', 'extras'])
  return {
    disabled: saved.disabled === true,
    seen: Array.isArray(saved.seen)
      ? [...new Set(saved.seen.filter((id): id is string => typeof id === 'string' && allowed.has(id)))]
      : [],
  }
}
