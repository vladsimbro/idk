<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { steps } from './steps'
import { programs, programId } from './content'
import StepList from './components/StepList.vue'
import HardwareScanner from './components/HardwareScanner.vue'
import ProgramCatalog from './components/ProgramCatalog.vue'
import ContextGuide from './components/ContextGuide.vue'
import { readStorage, writeStorage } from './lib/storage'
import { useNotices } from './composables/notices'
import { useVersion } from './composables/version'
const ready = ref(false),
  loading = ref(false),
  bootlog = ref(false),
  done = ref<Record<string, boolean>>({}),
  disabled = ref(false),
  navOpen = ref(false),
  current = ref('network')
const { queue, push: notify, update, dismiss, clear } = useNotices()
const { version, history } = useVersion(update)
const navigation = [
  ['network', 'Доступ к интернету'],
  ['diagnostic', 'Комплектующие'],
  ['steps', 'План установки'],
  ['settings', 'Настройки Windows'],
  ['extras', 'Программы'],
  ['maintenance', 'Очистка'],
]
const required = steps.filter((s) => !s.optional)
const completed = computed(() => required.filter((s) => done.value[s.id]).length)
const progress = computed(() => Math.round((completed.value / required.length) * 100))
let frame = 0,
  loaderTimeout: ReturnType<typeof setTimeout> | undefined
function change(id: string, value: boolean) {
  done.value = { ...done.value, [id]: value }
  writeStorage('ready-done', done.value)
  if (value)
    notify(
      'Шаг выполнен',
      steps.find((s) => s.id === id)?.title ||
        programs.find((p) => programId(p) === id)?.title ||
        'Выполнено',
    )
}
function reset() {
  done.value = {}
  writeStorage('ready-done', done.value)
  notify('Прогресс сброшен', 'Можно начать заново.')
}
function toggleGuide() {
  disabled.value = !disabled.value
  const saved = readStorage<Record<string, unknown>>('first-boot-guide-v1', {})
  writeStorage('first-boot-guide-v1', { ...saved, disabled: disabled.value, seen: saved?.seen })
}
function refresh() {
  const url = new URL(location.href)
  url.searchParams.set('refresh', Date.now().toString())
  location.replace(url.href)
}
function navCheck() {
  frame = 0
  let id = navigation[0][0]
  for (const [key] of navigation) {
    if (
      (document.getElementById(key)?.getBoundingClientRect().top ?? Infinity) <=
      Math.min(180, innerHeight / 3)
    )
      id = key
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4)
    id = navigation[navigation.length - 1][0]
  current.value = id
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(navCheck)
}
onMounted(() => {
  const saved = readStorage<unknown>('ready-done', {})
  if (saved && typeof saved === 'object')
    done.value = Object.fromEntries(
      [...steps.map((s) => s.id), ...programs.map(programId)].map((id) => [
        id,
        (saved as Record<string, unknown>)[id] === true,
      ]),
    )
  disabled.value = readStorage<{ disabled?: boolean }>('first-boot-guide-v1', {})?.disabled === true
  ready.value = true
  try {
    if (!sessionStorage.getItem('first-boot-log')) {
      sessionStorage.setItem('first-boot-log', '1')
      bootlog.value = true
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        loading.value = true
        loaderTimeout = setTimeout(() => (loading.value = false), 350)
      }
    }
  } catch {}
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  document.addEventListener('toggle', schedule, true)
  schedule()
})
onUnmounted(() => {
  clearTimeout(loaderTimeout)
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  document.removeEventListener('toggle', schedule, true)
  clear()
})
</script>
<template>
  <div :class="{ interactive: ready }">
    <a class="skip-link" href="#main">К основному содержимому</a>
    <Transition name="fade"
      ><div v-if="loading" id="firstboot-loader" aria-hidden="true">
        <div class="boot-title">FIRST BOOT<span class="cursor">_</span></div>
        <div class="boot-label">SYSTEM INITIALIZED</div>
        <div class="boot-segments"><i v-for="i in 20" :key="i"></i></div>
        <div class="boot-label">[ READY ]</div>
      </div></Transition
    >
    <div class="layout">
      <aside class="sidebar" :class="{ 'nav-open': navOpen }">
        <div class="nav-title">[ QUICK ACCESS ]</div>
        <button
          id="nav-toggle"
          class="js-only"
          type="button"
          :aria-expanded="navOpen"
          aria-controls="quick"
          @click="navOpen = !navOpen"
          @keydown.esc="navOpen = false"
        >
          Разделы сайта {{ navOpen ? '▴' : '▾' }}
        </button>
        <nav id="quick" aria-label="Разделы сайта">
          <a
            v-for="[id, label] in navigation"
            :key="id"
            :href="'#' + id"
            :class="{ current: ready && current === id }"
            :aria-current="ready && current === id ? 'location' : undefined"
            @click="navOpen = false"
            >{{ label }}</a
          >
        </nav>
      </aside>
      <main id="main">
        <header>
          <span class="brand">FIRST_BOOT.exe — SYSTEM INITIALIZATION</span
          ><span class="status">[ READY ] · v{{ version }}</span
          ><button class="guide-control js-only" type="button" :aria-pressed="!disabled" @click="toggleGuide">
            {{ disabled ? 'Включить подсказки' : 'Отключить подсказки' }}
          </button>
        </header>
        <div v-if="bootlog" id="bootlog" aria-hidden="true">
          <span>› SYSTEM INITIALIZED</span><span>› READY</span>
        </div>
        <section class="hero">
          <small>РУКОВОДСТВО · WINDOWS 11 · x64</small>
          <h1>FIRST BOOT<span class="cursor">_</span><br /><em>Первые шаги после установки Windows.</em></h1>
        </section>
        <section class="progress js-only">
          <div>
            <strong>{{ completed }} из {{ required.length }} обязательных шагов завершено</strong
            ><button type="button" @click="reset">Сбросить</button>
          </div>
          <div
            id="bar"
            role="progressbar"
            aria-label="Прогресс установки"
            :aria-valuenow="progress"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span v-for="i in 20" :key="i" :class="{ filled: i <= Math.round(progress / 5) }"></span>
          </div>
        </section>
        <section id="network" class="diagnostic">
          <small>NETWORK / ACCESS</small>
          <h2>Проверь доступ к интернету</h2>
          <p>Если интернет уже работает, переходи к плану установки.</p>
          <div class="links quick-start">
            <a class="link primary" href="#steps">Перейти к плану установки</a>
          </div>
          <details>
            <summary>Нет подключения к интернету?</summary>
            <p>
              Проверь кабель или Wi-Fi. При отсутствии сетевого адаптера скачай драйвер на другом устройстве с
              официального сайта производителя конкретной модели ПК или материнской платы и перенеси его через
              USB.
            </p>
          </details>
          <details>
            <summary>Не открываются отдельные сайты?</summary>
            <p>
              Если нужен доступ через собственный прокси, установи Happ. Приложение не предоставляет серверы:
              потребуется своя конфигурация.
            </p>
            <div class="links">
              <a
                class="link"
                href="https://github.com/Happ-proxy/happ-desktop/releases/latest/download/setup-Happ.x64.exe"
                >Скачать Happ x64 ↓</a
              >
              <a
                class="link"
                href="https://github.com/Happ-proxy/happ-desktop/releases/latest"
                target="_blank"
                rel="noopener noreferrer"
                >Официальный GitHub ↗</a
              >
            </div>
          </details>
        </section>
        <HardwareScanner :notify="notify" /><StepList
          :done="done"
          :notify="notify"
          @change="change"
        /><ProgramCatalog :notify="notify" :done="done" @change="change" />
        <StepList :done="done" :notify="notify" maintenance @change="change" />
        <section id="changelog">
          <details class="category">
            <summary>Журнал изменений</summary>
            <p>
              <strong>v3.0 · 30.12.2026</strong> — Vue 3, TypeScript, тесты, локальные шрифты, статические
              инструкции, улучшенная доступность и проверка отчётов.
            </p>
            <div v-if="history.length">
              <p v-for="(entry, i) in history" :key="i">{{ entry.date }} · {{ entry.subject }}</p>
            </div>
            <p>
              <strong>v2.3.1 · 29.12.2026</strong> — очистка устаревшего кода, версионирование сборок и
              уточнение VRAM.
            </p>
            <p>
              <strong>v2.3 · 29.12.2026</strong> — расширенный отчёт ПК, TXT, наборы программ, уведомления и
              анимации.
            </p>
            <p>
              <strong>v2.2 · декабрь 2026</strong> — упрощённый отчёт ПК, обучение, проверка обновлений и
              экран загрузки.
            </p>
            <p>
              <strong>v2.0–2.1 · декабрь 2026</strong> — компактные карточки, категории и переработка
              диагностики.
            </p>
            <p><strong>v1.x · декабрь 2026</strong> — первоначальный чек-лист, команды и каталог программ.</p>
            <a class="link" href="https://github.com/vladsimbro/idk/commits/main/">История коммитов ↗</a>
          </details>
        </section>
        <footer>
          Официальные источники · 30.12.2026 · Сайт не запускает команды автоматически. Для ноутбуков и
          готовых ПК приоритет — сайт производителя устройства. Windows 10 без ESU больше не получает обычные
          обновления безопасности.
          <details>
            <summary>Конфиденциальность и безопасность</summary>
            <p>
              Отчёт обрабатывается в браузере и не отправляется на сервер. Прогресс и настройки подсказок
              хранятся локально. Сайт проверяет собственный файл версии и не использует внешние шрифты или
              аналитику. Внешние сайты имеют собственные политики. Команды выполняются только вручную.
            </p>
          </details>
        </footer>
      </main>
    </div>
    <div id="guide-floating"></div>
    <ContextGuide :ready="ready" :disabled="disabled" />
    <div id="fb-notices" role="status" aria-live="polite" aria-atomic="true">
      <Transition name="fade" mode="out-in"
        ><div v-if="queue[0]" :key="queue[0].id" class="fb-notice">
          <strong>{{ queue[0].title }}</strong>
          <p>{{ queue[0].message }}</p>
          <div v-if="queue[0].kind === 'update'" class="links">
            <button class="primary" type="button" @click="refresh">Обновить</button
            ><button type="button" @click="dismiss">Позже</button>
          </div>
        </div></Transition
      >
    </div>
  </div>
</template>
