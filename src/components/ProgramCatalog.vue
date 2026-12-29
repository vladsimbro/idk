<script setup lang="ts">
import { computed, ref } from 'vue'
import { catalog, presets, settings, programId } from '../content'
import type { Notify } from '../composables/notices'
import AppIcon from './AppIcon.vue'
import CommandBlock from './CommandBlock.vue'
defineProps<{ notify: Notify; done: Record<string, boolean> }>()
const emit = defineEmits<{ change: [id: string, value: boolean] }>()
function revealProgram(id: string) {
  const card = document.getElementById('catalog-' + id)
  const details = card?.closest('details.category') as HTMLDetailsElement | null
  if (details) details.open = true
}
const selected = ref('')
const recommended = computed(() =>
  catalog.flatMap((g) => g.items).filter((x) => presets[selected.value]?.includes(x.title)),
)
</script>
<template>
  <section id="settings">
    <div class="section-label">03 / WINDOWS SETTINGS</div>
    <h2>Настройка Windows</h2>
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
          <details v-if="item.cmd" class="setting-command">
            <summary>Команда для CMD</summary>
            <CommandBlock :command="item.cmd" :notify="notify" />
          </details>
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
  <section id="extras">
    <div class="section-label">04 / EXTRAS</div>
    <h2>Дополнительные программы</h2>
    <p>
      Необязательно. Выбирай только то, чем пользуешься. Метки «Установлено» не влияют на обязательный
      прогресс.
    </p>
    <div class="preset-panel js-only">
      <h3>Готовые наборы</h3>
      <div class="links">
        <button
          v-for="(_, name) in presets"
          :key="name"
          type="button"
          :aria-pressed="selected === name"
          @click="selected = selected === name ? '' : name"
        >
          {{ name }}
        </button>
      </div>
      <div v-if="selected" aria-live="polite">
        <p>Рекомендуемые программы из каталога. Нажми на название, чтобы перейти к карточке.</p>
        <ul>
          <li v-for="item in recommended" :key="item.title">
            <a :href="'#catalog-' + programId(item)" @click="revealProgram(programId(item))"
              >{{ item.title }} ↗</a
            >
          </li>
        </ul>
      </div>
    </div>
    <div class="catalog">
      <template v-for="g in catalog" :key="g.title"
        ><details class="category">
          <summary>{{ g.title }} · {{ g.items.length }}</summary>
          <div class="program-list">
            <article
              v-for="item in g.items"
              :key="item.title"
              :id="'catalog-' + programId(item)"
              class="program-row"
            >
              <div class="program-info">
                <h3><AppIcon :title="item.title" />{{ item.title }}</h3>
                <p>{{ item.desc }}</p>
              </div>
              <div class="program-actions">
                <label class="program-installed js-only">
                  <input
                    type="checkbox"
                    :checked="!!done[programId(item)]"
                    :aria-label="item.title + ': установлено'"
                    @change="emit('change', programId(item), ($event.target as HTMLInputElement).checked)"
                  />
                  Установлено
                </label>
                <a
                  class="link program-download"
                  :href="item.url"
                  :aria-label="'Скачать ' + item.title"
                  target="_blank"
                  rel="noopener noreferrer"
                  >Скачать ↗</a
                >
              </div>
              <details v-if="item.cmd" class="program-command">
                <summary>Команда для CMD</summary>
                <CommandBlock :command="item.cmd" :notify="notify" />
              </details>
            </article>
          </div>
        </details>
        <div data-guide-host="extras"></div
      ></template>
    </div>
  </section>
</template>
