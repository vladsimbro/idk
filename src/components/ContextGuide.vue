<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { readStorage, writeStorage } from '../lib/storage'

const props = defineProps<{ disabled: boolean; ready: boolean }>()
const key = 'first-boot-guide-v1'
const items = [
  {
    id: 'hardware',
    selector: '#diagnostic h2',
    message: 'Не знаешь своё железо? Здесь можно быстро узнать его характеристики.',
  },
  {
    id: 'commands',
    selector: '.command button[data-copy]',
    message: 'Команду можно скопировать одним нажатием.',
  },
  {
    id: 'tips',
    selector: 'details:not([open]) > .tip',
    message: 'Наведи курсор или нажми на знак вопроса, чтобы узнать значение термина.',
  },
  {
    id: 'rows',
    selector: '#steps .step-detail:not([open]) > summary',
    message: 'Нажми на заголовок, чтобы увидеть подробности.',
  },
  {
    id: 'extras',
    selector: '#extras .category:not([open]) > summary',
    message: 'Раскрой нужную категорию, чтобы увидеть список программ.',
  },
]
type Item = (typeof items)[number]
const active = shallowRef<{ item: Item; target: HTMLElement; host: HTMLElement }>()
const card = ref<HTMLElement>()
const side = ref('inline')
const seen = new Set<string>()
let frame = 0,
  shownAt = 0,
  observer: ResizeObserver | undefined

function hide(mark: boolean) {
  if (active.value && mark) {
    seen.add(active.value.item.id)
    writeStorage(key, { seen: [...seen], disabled: props.disabled })
  }
  active.value = undefined
}
function visible(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && r.top >= 0 && r.top < innerHeight * 0.73
}
function position() {
  if (!active.value) return
  const r = active.value.target.getBoundingClientRect()
  const main = document.querySelector('main')!.getBoundingClientRect()
  const sidebar = document.querySelector('.sidebar')?.getBoundingClientRect()
  const width = 240,
    gap = 18
  const left = main.left - width - gap,
    right = main.right + gap
  const leftFree = left >= 12 && (!sidebar || sidebar.right <= left || sidebar.left >= left + width)
  const next =
    right + width <= document.documentElement.clientWidth - 12 ? 'right' : leftFree ? 'left' : 'inline'
  if (side.value !== next) {
    side.value = next
    void nextTick(position)
    return
  }
  if (!card.value || next === 'inline') return
  const height = card.value.offsetHeight
  const top = Math.max(12, Math.min(innerHeight - height - 12, r.top - 8))
  // Set individual CSSOM properties. CSP disallows serialized inline style attributes.
  card.value.style.setProperty('--guide-x', (next === 'right' ? right : left) + 'px')
  card.value.style.setProperty('--guide-y', top + 'px')
  card.value.style.setProperty('--arrow-y', Math.max(14, Math.min(height - 20, r.top - top + 16)) + 'px')
}
function check() {
  frame = 0
  if (!props.ready || props.disabled) return hide(false)
  if (active.value) {
    const { target, item } = active.value
    const used = !target.matches(item.selector)
    if (!used && visible(target)) return position()
    hide(used || Date.now() - shownAt > 1200)
    // Let the previous inline card leave the layout before measuring new targets.
    schedule()
    return
  }
  for (const item of items) {
    if (seen.has(item.id)) continue
    for (const target of document.querySelectorAll<HTMLElement>(item.selector)) {
      if (!visible(target)) continue
      const anchor = item.id === 'hardware' ? target : target.parentElement
      const host = anchor?.nextElementSibling
      if (!(host instanceof HTMLElement) || host.dataset.guideHost !== item.id) continue
      active.value = { item, target, host }
      shownAt = Date.now()
      position()
      void nextTick(position)
      return
    }
  }
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(check)
}
function close() {
  const target = active.value?.target
  hide(true)
  target?.focus({ preventScroll: true })
  schedule()
}
watch(() => [props.disabled, props.ready], schedule)
onMounted(() => {
  const saved = readStorage<{ seen?: unknown }>(key, {})
  if (Array.isArray(saved.seen)) {
    for (const id of saved.seen) if (typeof id === 'string') seen.add(id)
  }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  document.addEventListener('toggle', schedule, true)
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(schedule)
    observer.observe(document.querySelector('main')!)
  }
  schedule()
})
onUnmounted(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  document.removeEventListener('toggle', schedule, true)
})
</script>
<template>
  <Teleport v-if="ready && active" :to="side === 'inline' ? active.host : '#guide-floating'">
    <aside ref="card" class="guide-card" :class="'guide-' + side" aria-label="Подсказка">
      <div>
        <strong>ПОДСКАЗКА</strong>
        <p>{{ active.item.message }}</p>
      </div>
      <button type="button" @click="close">Понятно</button>
    </aside>
  </Teleport>
</template>
