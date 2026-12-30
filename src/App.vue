<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import StepList from './components/StepList.vue'
import HardwareScanner from './components/HardwareScanner.vue'
import ProgramCatalog from './components/ProgramCatalog.vue'
import WindowsSettings from './components/WindowsSettings.vue'
import ContextGuide from './components/ContextGuide.vue'
import SectionNav from './components/SectionNav.vue'
import ProgressSummary from './components/ProgressSummary.vue'
import AccessHelp from './components/AccessHelp.vue'
import NoticeHost from './components/NoticeHost.vue'
import ReleaseHistory from './components/ReleaseHistory.vue'
import SiteFooter from './components/SiteFooter.vue'
import { guideKey, readGuidePreferences, writeStorage } from './lib/storage'
import { useNotices } from './composables/notices'
import { useVersion } from './composables/version'
import { useChecklist } from './composables/checklist'
import { useViewport } from './composables/viewport'

const ready = ref(false)
const bootlog = ref(false)
const reportDirty = ref(false)
const guide = ref({ disabled: false, seen: [] as string[] })
const { tick, schedule } = useViewport()
const { done, completed, total, progress, nextId, nextTitle, optionalCompleted, change, reset } =
  useChecklist()
const { notice, updateVersion, push: notify, update, dismiss, dismissUpdate, undo, clear } = useNotices()
const { version, history } = useVersion(update)

function resetProgress(scope: 'required' | 'optional') {
  if (scope === 'required' ? !completed.value : !optionalCompleted.value) return
  const restore = reset(scope)
  notify(
    'Прогресс сброшен',
    scope === 'required' ? 'Дополнительные отметки сохранены.' : 'Обязательные отметки сохранены.',
    restore,
  )
}
function selectNext() {
  if (!nextId.value) return
  const row = document.getElementById('step-' + nextId.value)
  const detail = row?.querySelector<HTMLDetailsElement>('.step-detail')
  const category = row?.closest<HTMLDetailsElement>('.category')
  if (category) category.open = true
  if (detail) detail.open = true
  void nextTick(() => {
    row?.scrollIntoView({
      block: 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
    detail?.querySelector('summary')?.focus({ preventScroll: true })
  })
}
function updateGuide(value: { disabled: boolean; seen: string[] }) {
  guide.value = value
  writeStorage(guideKey, value)
  schedule()
}
function toggleGuide() {
  updateGuide({ ...guide.value, disabled: !guide.value.disabled })
}
function restartGuide() {
  updateGuide({ disabled: false, seen: [] })
}
function refresh() {
  if (
    reportDirty.value &&
    !window.confirm('Отчёт о комплектующих открыт. При обновлении он будет очищен. Обновить страницу?')
  )
    return
  const url = new URL(location.href)
  url.searchParams.set('refresh', Date.now().toString())
  location.replace(url.href)
}
function onStorage(event: StorageEvent) {
  if (event.key === guideKey) guide.value = readGuidePreferences()
}
onMounted(() => {
  guide.value = readGuidePreferences()
  ready.value = true
  try {
    if (!sessionStorage.getItem('first-boot-log')) {
      sessionStorage.setItem('first-boot-log', '1')
      bootlog.value = true
    }
  } catch {
    /* Storage can be disabled. */
  }
  window.addEventListener('storage', onStorage)
})
onUnmounted(() => {
  window.removeEventListener('storage', onStorage)
  clear()
})
</script>
<template>
  <div :class="{ interactive: ready }">
    <a class="skip-link" href="#main">К основному содержимому</a>
    <div class="layout">
      <SectionNav :ready="ready" :tick="tick" />
      <main id="main">
        <header class="topbar">
          <span class="topbar-path">Руководство по настройке Windows 11</span>
          <span class="status">v{{ version }}</span>
          <details class="help-menu progress-actions js-only">
            <summary>Управление прогрессом</summary>
            <div class="help-menu-actions">
              <button type="button" :disabled="!completed" @click="resetProgress('required')">
                Сбросить обязательные</button
              ><button type="button" :disabled="!optionalCompleted" @click="resetProgress('optional')">
                Сбросить дополнительные
              </button>
            </div>
          </details>
          <details class="help-menu js-only">
            <summary>Подсказки</summary>
            <div class="help-menu-actions">
              <button
                class="guide-control"
                type="button"
                :aria-pressed="!guide.disabled"
                @click="toggleGuide"
              >
                {{ guide.disabled ? 'Включить подсказки' : 'Отключить подсказки' }}</button><button
                type="button"
                @click="restartGuide"
              >
                Начать обучение заново
              </button>
            </div>
          </details>
        </header>
        <div class="hero plan-top">
          <div class="hero-copy">
            <h1>
              Подготовка системы<span class="cursor" :class="{ 'boot-once': bootlog }" aria-hidden="true"
                >_</span
              >
            </h1>
            <p>Обнови Windows, проверь устройства и настрой ПК.</p>
            <div id="bootlog" :class="{ 'boot-once': bootlog }" aria-hidden="true">
              <span>› SYSTEM INITIALIZED</span><span>› READY</span>
            </div>
          </div>
          <ProgressSummary
            :ready="ready"
            :completed="completed"
            :total="total"
            :progress="progress"
            :next-title="nextTitle"
            :next-id="nextId"
            @next="selectNext"
          />
        </div>
        <div class="plan-section">
          <StepList :done="done" :notify="notify" :next-id="nextId" @change="change" />
        </div>
        <div class="section-block">
          <WindowsSettings :notify="notify" />
        </div>
        <div class="section-block">
          <ProgramCatalog :notify="notify" :done="done" @change="change" />
        </div>
        <div class="section-block">
          <StepList :done="done" :notify="notify" maintenance @change="change" />
        </div>
        <aside class="section-block tools-panel" aria-label="Инструменты">
          <h2>Инструменты</h2>
          <p>Если нужно узнать характеристики ПК или открыть недоступные сайты.</p>
          <HardwareScanner :notify="notify" @dirty="reportDirty = $event" />
          <AccessHelp />
        </aside>
        <ReleaseHistory :history="history" />
        <SiteFooter />
      </main>
    </div>
    <ContextGuide
      :ready="ready"
      :disabled="guide.disabled"
      :seen="guide.seen"
      :tick="tick"
      @seen="updateGuide({ ...guide, seen: $event })"
    />
    <NoticeHost
      :notice="notice"
      :version="updateVersion"
      @undo="undo"
      @dismiss="dismiss"
      @refresh="refresh"
      @later="dismissUpdate"
    />
  </div>
</template>
