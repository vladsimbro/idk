<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { scanCommand } from '../content'
import { parseReport, type Profile } from '../lib/report'
import { copyText } from '../lib/copy'
import type { Notify } from '../composables/notices'
import CommandBlock from './CommandBlock.vue'
const props = defineProps<{ notify: Notify }>()
const emit = defineEmits<{ dirty: [value: boolean] }>()
const busy = ref(false)
const raw = ref(''),
  profile = ref<Profile | null>(null),
  message = ref(''),
  manual = ref<HTMLDetailsElement>(),
  input = ref<HTMLTextAreaElement>()
watch(
  () => !!profile.value || !!raw.value.trim(),
  (value) => emit('dirty', value),
)

function analyze(text: string) {
  try {
    profile.value = parseReport(text)
    message.value = ''
    props.notify('Отчёт получен', 'Характеристики компьютера готовы.')
    return true
  } catch (e) {
    message.value = (e as Error).message
    return false
  }
}
async function copy() {
  if (busy.value) return
  busy.value = true
  try {
    if (await copyText(scanCommand)) props.notify('Скопировано', 'Команда в буфере обмена.')
    else props.notify('Не удалось скопировать', 'Раскрой команду и скопируй вручную.')
  } finally {
    busy.value = false
  }
}
async function paste() {
  if (busy.value) return
  busy.value = true
  try {
    // Never echo unrelated clipboard contents into the manual field.
    if (analyze(await navigator.clipboard.readText())) {
      raw.value = ''
      return
    }
  } catch {
    message.value = 'Вставь отчёт вручную через Ctrl + V.'
  } finally {
    busy.value = false
  }
  if (manual.value) manual.value.open = true
  await nextTick()
  input.value?.focus()
  input.value?.select()
}
function onInput(event: Event) {
  message.value = profile.value ? 'Нажми «Показать комплектующие», чтобы обновить данные.' : ''
  if ((event as InputEvent).inputType === 'insertFromPaste') {
    analyze((event.target as HTMLTextAreaElement).value)
  }
}
function clear() {
  raw.value = ''
  profile.value = null
  message.value = ''
}
function exportProfile() {
  if (!profile.value) return
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + profile.value.map(([k, v]) => k + ': ' + v).join('\r\n')], {
      type: 'text/plain;charset=utf-8',
    }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'FIRST-BOOT-PC.txt'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  props.notify('Скачивание началось', 'Характеристики ПК в TXT.')
}
</script>
<template>
  <section id="diagnostic" class="diagnostic">
    <details class="tool-disclosure">
      <summary><h2>Комплектующие компьютера</h2></summary>

      <p>
        Необязательный шаг. Если не знаешь, какое железо установлено, скопируй команду, выполни её в CMD (Win
        + R → cmd), дождись DONE и нажми «Получить результат».
      </p>
      <p>
        Команда заменит содержимое буфера обмена. Сайт обрабатывает отчёт в этой вкладке. Для сохранения
        скачай TXT до перезагрузки страницы.
      </p>
      <details>
        <summary>Посмотреть команду</summary>
        <CommandBlock :command="scanCommand" :notify="notify" hide-copy />
      </details>
      <div class="links js-only">
        <button type="button" :disabled="busy" @click="copy">Копировать команду</button
        ><button type="button" :disabled="busy" @click="paste">Получить результат</button>
      </div>
      <details ref="manual" class="js-only" id="manual-paste">
        <summary>Вставить отчёт вручную</summary>
        <p>
          Если в CMD появилось Clipboard unavailable, скопируй из окна текст от первой фигурной скобки до
          последней. Вставь его сюда.
        </p>
        <textarea
          :readonly="busy"
          ref="input"
          v-model="raw"
          aria-label="Отчёт о комплектующих"
          placeholder="Ctrl + V"
          maxlength="200000"
          @input="onInput"
          spellcheck="false"
          autocomplete="off"
        ></textarea
        ><button type="button" :disabled="busy" @click="analyze(raw)">Показать комплектующие</button>
      </details>
      <p v-if="message" role="status" class="report-message">
        {{ message }} <span v-if="profile">Ниже — предыдущий отчёт.</span>
      </p>
      <div v-if="profile" id="hint">
        <dl class="hardware-grid">
          <template v-for="[label, value] in profile" :key="label"
            ><dt>{{ label }}</dt>
            <dd>{{ value }}</dd></template
          >
        </dl>
        <div class="links">
          <button type="button" @click="exportProfile">Скачать TXT</button
          ><button type="button" :disabled="busy" @click="clear">Очистить результат</button>
        </div>
      </div>
      <p class="no-js-only">
        При отключённом JavaScript команда доступна для ручного копирования. Для отображения отчёта включи
        JavaScript.
      </p>
    </details>
    <div data-guide-host="hardware"></div>
  </section>
</template>
