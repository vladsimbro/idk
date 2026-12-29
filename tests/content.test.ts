import { describe, expect, it } from 'vitest'
import { catalog, presets, programId, programs, settings } from '../src/content'
import { groups, steps } from '../src/steps'
describe('content structure', () => {
  it('covers every step exactly once and preserves the mandatory sequence', () => {
    const ids = groups.flatMap((group) => group.ids)
    expect(new Set(ids).size).toBe(ids.length)
    expect([...ids].sort()).toEqual(steps.map((step) => step.id).sort())
    expect(ids.filter((id) => !steps.find((step) => step.id === id)!.optional)).toEqual([
      'update',
      'drivers',
      'gpu',
      'check',
    ])
  })
  it('does not duplicate programs across groups or installation steps', () => {
    const names = programs.map((program) => program.title.toLowerCase().trim())
    const ids = programs.map(programId)
    expect(new Set(names).size).toBe(names.length)
    expect(new Set(ids).size).toBe(ids.length)
    expect(steps.some((step) => names.includes(step.title.toLowerCase()))).toBe(false)
    expect(programs.every((program) => new URL(program.url).protocol === 'https:')).toBe(true)
    expect(catalog.every((group) => group.items.length > 0)).toBe(true)
    expect(settings.every((setting) => setting.url.startsWith('ms-settings:'))).toBe(true)
  })
  it('presets only reference unique programs in the catalog', () => {
    for (const names of Object.values(presets)) {
      expect(new Set(names).size).toBe(names.length)
      expect(names.every((name) => programs.some((program) => program.title === name))).toBe(true)
    }
  })
})
