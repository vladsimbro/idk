<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { scanCommand } from '../content'
import { parseReport, type Profile } from '../lib/report'
import { copyText } from '../lib/copy'
import type { Notify } from '../composables/notices'
import CommandBlock from './CommandBlock.vue'
const props = defineProps<{ notify: Notify }>()
const raw = ref(''),
  profile = ref<Profile | null>(null),
  message = ref(''),
  manual = ref<HTMLDetailsElement>(),
  input = ref<HTMLTextAreaElement>()
function analyze(text: string) {
  try {
    profile.value = parseReport(text)
    message.value = ''
    props.notify('Отчёт получен', 'Характеристики компьютера готовы.')
  } catch (e) {
    profile.value = null
    message.value = (e as Error).message
  }
}
async function copy() {
  if (await copyText(scanCommand)) props.notify('Скопировано', 'Команда в буфере обмена.')
  else props.notify('Не удалось скопировать', 'Раскрой команду и скопируй вручную.')
}
async function paste() {
  clear()
  try {
    // Don't expose unrelated clipboard contents in the manual input.
    analyze(await navigator.clipboard.readText())
    if (profile.value) return
  } catch {
    message.value = 'Вставь отчёт вручную через Ctrl + V.'
  }
  if (manual.value) manual.value.open = true
  await nextTick()
  input.value?.focus()
}
function onInput(event: Event) {
  profile.value = null
  message.value = ''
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
    <h2>Комплектующие компьютера</h2>
    <div data-guide-host="hardware"></div>
    <p>
      Необязательный шаг. Если не знаешь, какое железо установлено, скопируй команду, выполни её в CMD (Win +
      R → cmd), дождись DONE и нажми «Получить результат».
    </p>
    <p>Команда записывает отчёт в буфер обмена. Сайт разбирает его прямо в браузере.</p>
    <details>
      <summary>Посмотреть команду</summary>
      <CommandBlock :command="scanCommand" :notify="notify" hide-copy />
    </details>
    <div class="links js-only">
      <button type="button" @click="copy">Копировать команду</button
      ><button type="button" @click="paste">Получить результат</button>
    </div>
    <details ref="manual" class="js-only" id="manual-paste">
      <summary>Вставить отчёт вручную</summary>
      <textarea
        ref="input"
        v-model="raw"
        aria-label="Отчёт о комплектующих"
        placeholder="Ctrl + V"
        maxlength="200000"
        @input="onInput"
        spellcheck="false"
        autocomplete="off"
      ></textarea
      ><button type="button" @click="analyze(raw)">Показать комплектующие</button>
    </details>
    <p v-if="message" role="status" class="report-message">{{ message }}</p>
    <div v-if="profile" id="hint">
      <dl class="hardware-grid">
        <template v-for="[label, value] in profile" :key="label"
          ><dt>{{ label }}</dt>
          <dd>{{ value }}</dd></template
        >
      </dl>
      <div class="links">
        <button type="button" @click="exportProfile">Скачать TXT</button
        ><button type="button" @click="clear">Очистить результат</button>
      </div>
    </div>
    <p class="no-js-only">
      При отключённом JavaScript команда доступна для ручного копирования. Для отображения отчёта включи
      JavaScript.
    </p>
  </section>
</template>
