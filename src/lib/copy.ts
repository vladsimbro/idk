export async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const active = document.activeElement as HTMLElement | null
    const a = document.createElement('textarea')
    a.value = value
    a.className = 'clipboard-helper'
    a.setAttribute('readonly', '')
    document.body.append(a)
    a.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      a.remove()
      active?.focus()
    }
  }
}
