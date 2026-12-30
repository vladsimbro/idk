<script setup lang="ts">
import { settings } from '../content'
import type { Notify } from '../composables/notices'
import AppIcon from './AppIcon.vue'
import CommandBlock from './CommandBlock.vue'
defineProps<{ notify: Notify }>()
</script>
<template>
  <section id="settings">
    <h2>Настройка Windows</h2>
    <p>После обязательных проверок настрой параметры системы под себя.</p>
    <div class="settings-list">
      <details v-for="item in settings" :key="item.title" class="setting-row">
        <summary>
          <AppIcon :title="item.title" />
          <span class="setting-text"
            ><strong>{{ item.title }}</strong
            ><span>{{ item.desc }}</span></span
          >
          <span class="row-arrow" aria-hidden="true"></span>
        </summary>
        <div class="setting-body">
          <a class="link primary" :href="item.url">Открыть параметры ↗</a>
          <CommandBlock v-if="item.cmd" :command="item.cmd" :notify="notify" />
        </div>
      </details>
    </div>
    <details class="category">
      <summary>Резервная копия и точка восстановления</summary>
      <p>
        Сохрани важные файлы отдельно, например на внешнем накопителе. Точка восстановления помогает вернуть
        системные настройки, но не заменяет копию личных файлов.
      </p>
      <a
        class="link"
        href="https://support.microsoft.com/en-us/windows/experience/backup-recovery/system-protection"
        target="_blank"
        rel="noopener noreferrer"
        >Инструкция Microsoft ↗</a
      >
    </details>
  </section>
</template>
