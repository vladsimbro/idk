import { describe, expect, it } from 'vitest'
import { parseReport } from '../src/lib/report'

const gibibyte = 1024 ** 3

describe('parseReport', () => {
  it('formats the full hardware profile from a PowerShell report', () => {
    const raw = JSON.stringify({
      CPU: [{ Name: ' AMD Ryzen 9 ' }],
      GPU: [
        { Name: 'NVIDIA GeForce', VRAMBytes: gibibyte * 12 },
        { Name: 'AMD Radeon Graphics', AdapterRAM: gibibyte },
      ],
      RAM_GB: 31.7,
      Memory: [
        {
          Manufacturer: 'Kingston',
          PartNumber: 'KF560',
          Capacity: 16 * gibibyte,
          Speed: 6000,
          ConfiguredClockSpeed: 5600,
        },
        { Manufacturer: 'Kingston', Capacity: 16 * gibibyte, Speed: 6000 },
      ],
      BIOS: [{ SMBIOSBIOSVersion: 'F10' }],
      Disks: [{ Model: 'NVMe SSD', Size: 1e12 }],
      Board: [{ Manufacturer: 'ASUS', Product: 'B650' }],
      PC: [{ Manufacturer: 'OEM', Model: 'Desktop' }],
      Windows: [{ Caption: 'Windows 11 Pro', OSArchitecture: '64-bit', BuildNumber: '26100' }],
    })

    expect(Object.fromEntries(parseReport(raw))).toEqual({
      Процессор: 'AMD Ryzen 9',
      Видеокарта:
        'NVIDIA GeForce · VRAM (реестр, оценка): 12 ГБ; AMD Radeon Graphics · VRAM: уточни в диспетчере задач',
      ОЗУ: '31.7 ГБ',
      'Планки RAM': 'Kingston · KF560 · 16 ГБ · 5600 MT/s; Kingston · 16 ГБ · 6000 MT/s',
      BIOS: 'F10',
      Накопители: 'NVMe SSD · 1000 ГБ',
      'Материнская плата': 'ASUS · B650',
      'Модель ПК': 'OEM · Desktop',
      Windows: 'Windows 11 Pro · 64-bit · Build 26100',
    })
  })

  it('extracts legacy JSON from terminal output and handles braces in quoted values', () => {
    const cpu = 'OEM "Engineering {Sample}" \\ Model'
    const raw = JSON.stringify({ CPU: cpu, GPU: ['First GPU', 'Second GPU'], RAM_GB: '16' })
    const profile = Object.fromEntries(
      parseReport(`C:\\> echo {not JSON}\r\n{"message":"starting"}\r\n${raw}\r\nDONE`),
    )

    expect(profile['Процессор']).toBe(cpu)
    expect(profile['Видеокарта']).toBe('First GPU; Second GPU')
    expect(profile['ОЗУ']).toBe('16 ГБ')
    expect(profile['Windows']).toBe('Не определено')
  })

  it('ignores malformed optional fields and out-of-range numbers', () => {
    const raw = JSON.stringify({
      CPU: { Name: 'Processor' },
      GPU: [{ Name: 'Graphics', VRAMBytes: Number.MAX_SAFE_INTEGER + 1 }],
      RAM_GB: '-16',
      Memory: [null, { Manufacturer: 'Memory', Capacity: true, Speed: -6000 }],
      Disks: { Model: 'Disk', Size: 'Infinity' },
    })
    const profile = Object.fromEntries(parseReport(raw))

    expect(profile['ОЗУ']).toBe('Не определено')
    expect(profile['Видеокарта']).toBe('Graphics · VRAM: уточни в диспетчере задач')
    expect(profile['Планки RAM']).toBe('Memory')
    expect(profile['Накопители']).toBe('Disk')
  })

  it.each([
    '',
    'arbitrary text',
    '{"GPU":"Graphics"}',
    '{"CPU":"Processor","GPU":[42]}',
    '{"CPU":[],"GPU":[]}',
    '{"CPU":"Processor","GPU":"Graphics"',
  ])('rejects invalid input %j', (raw) => {
    expect(() => parseReport(raw)).toThrow('Не удалось распознать отчёт')
  })

  it('rejects reports over the size limit', () => {
    const raw = JSON.stringify({ CPU: 'Processor', GPU: 'Graphics' }).padEnd(200_001)
    expect(() => parseReport(raw)).toThrow('Отчёт слишком большой')
  })
})

describe('hardware envelope', () => {
  const data = {
    CPU: [{ Name: 'CPU' }],
    GPU: [{ Name: 'GPU', VRAMBytes: gibibyte * 8, VRAMSource: 'HardwareInformation.qwMemorySize' }],
  }
  const envelope = { schema: 'first-boot.hardware', version: 1, data }

  it('accepts a versioned report after terminal output and a legacy report', () => {
    const raw = 'C:\\> {"CPU":"old","GPU":[]}\r\n' + JSON.stringify(envelope, null, 2)
    const profile = Object.fromEntries(parseReport(raw))
    expect(profile['Процессор']).toBe('CPU')
    expect(profile['Видеокарта']).toContain('8 ГБ')
  })

  it('requires explicit registry provenance for current reports', () => {
    const raw = JSON.stringify({
      ...envelope,
      data: { ...data, GPU: [{ Name: 'GPU', VRAMBytes: gibibyte }] },
    })
    expect(Object.fromEntries(parseReport(raw))['Видеокарта']).toContain('диспетчере задач')
  })

  it.each([
    { ...envelope, version: 2 },
    { ...envelope, schema: 'other', ...data },
    { ...envelope, data: { ...data, CPU: 'wrong shape' } },
    { ...envelope, data: { ...data, GPU: [{ Name: {} }] } },
    { ...envelope, data: { ...data, Disks: [null] } },
    [data],
    { ...data, GPU: Array(129).fill({ Name: 'GPU' }) },
  ])('does not downgrade invalid envelopes or nested arrays to legacy reports', (value) => {
    expect(() => parseReport(JSON.stringify(value))).toThrow('Не удалось распознать отчёт')
  })

  it('does not allow injected TXT lines or bidi overrides in device names', () => {
    const raw = JSON.stringify({ CPU: 'Test\r\nWindows\u202e', GPU: [] })
    expect(Object.fromEntries(parseReport(raw))['Процессор']).toBe('Test  Windows')
  })
})

it('produces a single quoted CMD argument for a local hardware read', async () => {
  const { scanCommand } = await import('../src/content')
  expect(scanCommand).toMatch(/^powershell -NoProfile -NonInteractive -Command "[^"%!\r\n]+"$/)
  expect(scanCommand.length).toBeLessThan(8191)
  expect(scanCommand).toContain("schema = 'first-boot.hardware'")
  expect(scanCommand).toContain('Set-Clipboard -Value $json')
  expect(scanCommand).not.toMatch(
    /AdapterRAM|Win32_PnPSignedDriver|pnputil|winget|Invoke-WebRequest|Invoke-RestMethod|Set-ItemProperty/i,
  )
})

it('recovers complete JSON lines after broken console prefixes', () => {
  const profile = parseReport('CMD error {\n' + JSON.stringify({ CPU: [{ Name: 'Recovery CPU' }], GPU: [] }))
  expect(profile.find(([name]) => name === 'Процессор')?.[1]).toBe('Recovery CPU')
})
