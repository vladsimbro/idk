<script setup lang="ts">
import { computed } from 'vue'
import { steps, groups } from '../steps'
import CommandBlock from './CommandBlock.vue'
import AppIcon from './AppIcon.vue'
import type { Notify } from '../composables/notices'
const props = defineProps<{
  done: Record<string, boolean>
  notify: Notify
  maintenance?: boolean
  nextId?: string
}>()
const emit = defineEmits<{ change: [id: string, value: boolean] }>()
const tips: Record<string, string> = {
  vc: 'Системные библиотеки, необходимые многим приложениям.',
  dx: 'Графические и игровые API; старым играм иногда нужны дополнительные библиотеки.',
  old: 'Файлы предыдущей установки Windows.',
  winget: 'Менеджер пакетов Windows.',
}
const grouped = computed(() =>
  groups
    .filter((g) => (props.maintenance ? g.ids.includes('old') : !g.ids.includes('old')))
    .map((g) => ({ ...g, steps: g.ids.map((id) => steps.find((s) => s.id === id)!) })),
)
</script>
<template>
  <section
    :id="maintenance ? 'maintenance' : 'steps'"
    :aria-labelledby="maintenance ? 'maintenance-title' : 'steps-title'"
  >
    <h2 :id="maintenance ? 'maintenance-title' : 'steps-title'">
      {{ maintenance ? 'Очистка после настройки' : 'План установки' }}
    </h2>
    <p v-if="maintenance">
      Необязательно. Удаляй файлы предыдущей системы, только когда всё проверено и важные данные сохранены
      отдельно.
    </p>
    <p v-else>Выполни проверки по порядку. Драйверы и библиотеки устанавливай только при необходимости.</p>
    <details
      v-for="g in grouped"
      :key="g.title"
      class="category"
      :open="maintenance || g.ids.includes('update')"
    >
      <summary>{{ g.title }}</summary>
      <article
        v-for="s in g.steps"
        :key="s.id"
        :id="'step-' + s.id"
        class="step"
        :class="[
          s.optional ? 'optional' : 'required',
          { done: done[s.id], 'next-required': nextId === s.id },
        ]"
      >
        <label class="step-check js-only"
          ><input
            type="checkbox"
            :aria-label="s.title + ': выполнено'"
            :checked="!!done[s.id]"
            @change="emit('change', s.id, ($event.target as HTMLInputElement).checked)"
        /></label>
        <div class="step-body">
          <details class="step-detail">
            <summary>
              <span class="tag" :class="{ 'tag-redundant': !s.optional && !done[s.id] && nextId !== s.id }">{{
                done[s.id]
                  ? 'ГОТОВО'
                  : nextId === s.id
                    ? 'СЛЕДУЮЩИЙ ШАГ'
                    : s.optional
                      ? 'ПО НЕОБХОДИМОСТИ'
                      : 'ОБЯЗАТЕЛЬНО'
              }}</span><span class="step-title"><AppIcon :title="s.title" />{{ s.title }}</span>
            </summary>
            <p>{{ s.desc }}</p>
            <div v-if="tips[s.id]" class="term">
              <details>
                <summary class="tip" :aria-label="'Что такое ' + s.title" :title="tips[s.id]">?</summary>
                <p>{{ tips[s.id] }}</p>
              </details>
              <div data-guide-host="tips"></div>
            </div>
            <div v-if="s.links.length" class="links">
              <a
                v-for="[name, url] in s.links"
                :key="url"
                class="link"
                :href="url"
                target="_blank"
                rel="noopener noreferrer"
                >{{ name }} ↗</a
              >
            </div>
            <details v-if="s.cmd">
              <summary>Команда для CMD</summary>
              <CommandBlock :command="s.cmd" :notify="notify" />
            </details>
            <div v-if="s.sourceGroups" class="driver-sources">
              <h4>Официальные источники драйверов</h4>
              <details v-for="group in s.sourceGroups" :key="group.title" class="driver-group">
                <summary>{{ group.title }}</summary>
                <p>{{ group.note }}</p>
                <ul class="driver-links">
                  <li v-for="[name, url] in group.links" :key="url">
                    <a :href="url" target="_blank" rel="noopener noreferrer">{{ name }} ↗</a>
                  </li>
                </ul>
              </details>
            </div>
          </details>
          <div data-guide-host="rows"></div>
        </div>
      </article>
    </details>
  </section>
</template>
