type RecordValue = Record<string, unknown>
export type Profile = [string, string][]
const isObject = (value: unknown): value is RecordValue =>
  !!value && typeof value === 'object' && !Array.isArray(value)
const list = (value: unknown): unknown[] =>
  Array.isArray(value) ? value.slice(0, 128) : value == null ? [] : [value]
const str = (v: unknown) =>
  typeof v === 'string'
    ? v
        .replace(/[\x00-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069]/g, ' ')
        .trim()
        .slice(0, 512)
    : ''
const num = (v: unknown) =>
  (typeof v === 'number' || (typeof v === 'string' && /^\d+(\.\d+)?$/.test(v))) &&
  Number.isFinite(Number(v)) &&
  Number(v) > 0 &&
  Number(v) <= Number.MAX_SAFE_INTEGER
    ? Number(v)
    : 0
const unknown = 'Не определено'
const join = (a: string[]) => a.filter(Boolean).join(' · ')
const names = (v: unknown) =>
  list(v)
    .map((x) =>
      typeof x === 'string'
        ? str(x)
        : isObject(x)
          ? str(x.Name) || join([str(x.Manufacturer), str(x.Product) || str(x.Model)])
          : '',
    )
    .filter(Boolean)
    .join(' · ')
const gb = (v: unknown, divisor = 1073741824) =>
  num(v) ? Math.round((num(v) / divisor) * 10) / 10 + ' ГБ' : ''
const field = (v: unknown, key: string) => (isObject(v) ? v[key] : undefined)
function validDevices(value: unknown) {
  if (Array.isArray(value) && value.length > 128) return false
  return list(value).every((device) => !!str(isObject(device) ? device.Name : device))
}
function validReport(d: unknown): d is RecordValue {
  if (!isObject(d) || !Object.hasOwn(d, 'CPU') || !Object.hasOwn(d, 'GPU')) return false
  if (!validDevices(d.CPU) || !validDevices(d.GPU)) return false
  return list(d.CPU).length + list(d.GPU).length > 0
}

function unpack(candidate: unknown) {
  if (!isObject(candidate)) return
  const envelope = ['schema', 'version', 'data'].some((key) => Object.hasOwn(candidate, key))
  if (!envelope) return validReport(candidate) ? { data: candidate, legacy: true } : undefined
  if (candidate.schema !== 'first-boot.hardware' || candidate.version !== 1) return
  const d = candidate.data
  if (!validReport(d)) return
  for (const key of ['CPU', 'GPU', 'Memory', 'BIOS', 'Disks', 'Board', 'PC', 'Windows']) {
    if (key !== 'CPU' && key !== 'GPU' && !Object.hasOwn(d, key)) continue
    const entries = d[key]
    if (!Array.isArray(entries) || entries.length > 128 || !entries.every(isObject)) return
  }
  return { data: d, legacy: false }
}

function graphics(device: unknown, legacy: boolean): string {
  if (!isObject(device)) return str(device)
  // Older exports predate VRAMSource. Never substitute Win32_VideoController.AdapterRAM.
  const source = device.VRAMSource
  const registry = (legacy && source === undefined) || source === 'HardwareInformation.qwMemorySize'
  const bytes = num(device.VRAMBytes)
  const memory =
    registry && Number.isSafeInteger(bytes) && bytes >= 1048576
      ? 'VRAM (реестр, оценка): ' + (bytes < 1073741824 ? Math.round(bytes / 1048576) + ' МБ' : gb(bytes))
      : 'VRAM: уточни в диспетчере задач'
  return join([str(device.Name), memory])
}

export function parseReport(raw: string): Profile {
  if (typeof raw !== 'string') throw Error('Не удалось распознать отчёт.')
  if (raw.length > 200000) throw Error('Отчёт слишком большой. Скопируй результат команды заново.')
  // Accept JSON with surrounding CMD output. Bound scan time by a single pass.
  let start = -1,
    depth = 0,
    quote = false,
    escape = false
  let report: ReturnType<typeof unpack>
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]
    if (depth && quote) {
      if (escape) escape = false
      else if (ch === '\\') escape = true
      else if (ch === '"') quote = false
      continue
    }
    if (depth && ch === '"') {
      quote = true
      continue
    }
    if (ch === '{' || ch === '[') {
      if (!depth) start = i
      depth++
    }
    if ((ch === '}' || ch === ']') && depth && --depth === 0) {
      try {
        const candidate: unknown = JSON.parse(raw.slice(start, i + 1))
        const parsed = unpack(candidate)
        if (parsed) report = parsed
      } catch {
        // A pasted console transcript can contain unrelated braces before the JSON.
      }
    }
  }
  // The generated command outputs compressed JSON on a separate line. A broken
  // console prefix can leave unmatched brackets; recover only complete lines,
  // never a nested object from an invalid versioned envelope.
  if (!report && depth > 0) {
    for (const line of raw
      .split(/\r?\n/)
      .filter((line) => line.trimStart().startsWith('{'))
      .slice(-16)) {
      try {
        const candidate: unknown = JSON.parse(line.trim())
        const parsed = unpack(candidate)
        if (parsed) report = parsed
      } catch {
        // Not a complete JSON line.
      }
    }
  }
  if (!report)
    throw Error('Не удалось распознать отчёт. Выполни команду заново и нажми «Получить результат».')
  const { data: d, legacy } = report
  const gpus = list(d.GPU)
    .map((device) => graphics(device, legacy))
    .join('; ')
  const modules = list(d.Memory)
    .filter(isObject)
    .map((x) => {
      const speed = num(x.ConfiguredClockSpeed) || num(x.Speed)
      return join([str(x.Manufacturer), str(x.PartNumber), gb(x.Capacity), speed ? speed + ' MT/s' : ''])
    })
    .filter(Boolean)
    .join('; ')
  const disks = list(d.Disks)
    .filter(isObject)
    .map((x) => join([str(x.Model), gb(x.Size, 1e9)]))
    .filter(Boolean)
    .join('; ')
  const os = list(d.Windows)[0]
  return [
    ['Процессор', names(d.CPU)],
    ['Видеокарта', gpus],
    ['ОЗУ', num(d.RAM_GB) ? num(d.RAM_GB) + ' ГБ' : ''],
    ['Планки RAM', modules],
    [
      'BIOS',
      list(d.BIOS)
        .map((x) => str(field(x, 'SMBIOSBIOSVersion')) || str(x))
        .filter(Boolean)
        .join(' · '),
    ],
    ['Накопители', disks],
    ['Материнская плата', names(d.Board)],
    ['Модель ПК', names(d.PC)],
    [
      'Windows',
      join([
        str(field(os, 'Caption')),
        str(field(os, 'OSArchitecture')),
        str(field(os, 'BuildNumber')) ? 'Build ' + str(field(os, 'BuildNumber')) : '',
      ]),
    ],
  ].map(([label, value]) => [label, value || unknown] as [string, string])
}
