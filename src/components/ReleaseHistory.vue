<script setup lang="ts">
import type { ReleaseEntry } from '../composables/version'
defineProps<{ history: ReleaseEntry[] }>()
</script>
<template>
  <section id="changelog">
    <details class="category">
      <summary>Журнал изменений</summary>
      <p>
        <strong>v3.1.1 · 30.12.2026</strong> — последовательная компоновка, читаемая типографика, отдельные
        инструменты и исправление подсказок.
      </p>
      <p>
        <strong>v3.1 · 30.12.2026</strong> — Carbon Console, исправления UX, модульная архитектура, обработка
        ошибок и расширенное тестирование.
      </p>
      <p>
        <strong>v3.0 · 30.12.2026</strong> — Vue 3, TypeScript, тесты, локальные шрифты, статические
        инструкции, улучшенная доступность и проверка отчётов.
      </p>
      <div v-if="history.length">
        <p v-for="(entry, i) in history" :key="i">{{ entry.date }} · {{ entry.subject }}</p>
      </div>
      <p>
        <strong>v2.3.1 · 29.12.2026</strong> — очистка устаревшего кода, версионирование сборок и уточнение
        VRAM.
      </p>
      <p>
        <strong>v2.3 · 29.12.2026</strong> — расширенный отчёт ПК, TXT, наборы программ, уведомления и
        анимации.
      </p>
      <p>
        <strong>v2.2 · декабрь 2026</strong> — упрощённый отчёт ПК, обучение, проверка обновлений и экран
        загрузки.
      </p>
      <p>
        <strong>v2.0–2.1 · декабрь 2026</strong> — компактные карточки, категории и переработка диагностики.
      </p>
      <p><strong>v1.x · декабрь 2026</strong> — первоначальный чек-лист, команды и каталог программ.</p>
      <a class="link" href="https://github.com/vladsimbro/idk/commits/main/">История коммитов ↗</a>
    </details>
  </section>
</template>
