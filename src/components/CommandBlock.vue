<script setup lang="ts">
import { computed } from 'vue'
import { copyText } from '../lib/copy'
import type { Notify } from '../composables/notices'
const props = defineProps<{ command: string; notify: Notify; hideCopy?: boolean }>()
const tokens = computed(() =>
  props.command.split(
    /("(?:[^"\\]|\\.)*"|--?[\w-]+|\b(?:winget|powershell|start|pnputil|if|else|echo|devmgmt\.msc|Get-CimInstance|Select-Object|ConvertTo-Json)\b)/gi,
  ),
)
async function copy() {
  if (await copyText(props.command)) props.notify('Скопировано', 'Команда в буфере обмена.')
  else props.notify('Не удалось скопировать', 'Выдели и скопируй команду вручную.')
}
</script>
<template>
  <div class="command">
    <div class="cmd-title">CMD.EXE</div>
    <pre><code><template v-for="(token,i) in tokens" :key="i"><span v-if="i%2" :class="token.startsWith('&quot;')?'syntax-string':token.startsWith('-')?'syntax-option':'syntax-command'">{{ token }}</span><template v-else>{{ token }}</template></template></code></pre>
    <button v-if="!hideCopy" class="js-only" data-copy type="button" @click="copy">Копировать</button>
  </div>
  <div v-if="!hideCopy" data-guide-host="commands"></div>
</template>
