<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'

const props = defineProps<{ disabled: boolean; ready: boolean; seen: string[]; tick: number }>()
const emit = defineEmits<{ seen: [ids: string[]] }>()
const items = [
  {
    id: 'hardware',
    selector: '#diagnostic > .tool-disclosure > summary',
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
const destination = shallowRef<HTMLElement | string>('#guide-rail')
const side = computed(() => (typeof destination.value === 'string' ? 'rail' : 'inline'))
function hide() {
  active.value?.target.classList.remove('guide-target')
  active.value = undefined
}
function visible(el: HTMLElement) {
  // A collapsed native disclosure may still report a layout rect during CSS transitions.
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement && !parent.open) {
      const summary = parent.querySelector(':scope > summary')
      if (!summary?.contains(el)) return false
    }
  }
  const rect = el.getBoundingClientRect()
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.top >= (innerWidth <= 800 ? 100 : 0) &&
    rect.top < innerHeight * 0.8
  )
}
function hostFor(item: Item, target: HTMLElement) {
  if (item.id === 'hardware')
    return target.closest('#diagnostic')?.querySelector<HTMLElement>('[data-guide-host="hardware"]')
  const host = target.parentElement?.nextElementSibling
  return host instanceof HTMLElement && host.dataset.guideHost === item.id ? host : undefined
}
function mark(id: string) {
  if (!props.seen.includes(id)) emit('seen', [...props.seen, id])
}
function check() {
  // On narrow screens the hint flows with the target instead of overlaying it.
  // Wait for the first scroll, so hydration never pushes the initial checklist down.
  if (!props.ready || props.disabled || (innerWidth <= 1000 && scrollY < 24 && !active.value)) {
    hide()
    return
  }
  if (active.value) {
    const { target, item, host } = active.value
    if (!target.matches(item.selector)) {
      mark(item.id)
      hide()
    } else if (!props.seen.includes(item.id) && visible(target)) {
      destination.value = innerWidth > 1000 ? '#guide-rail' : host
      return
    } else hide()
  }
  for (const item of items) {
    if (props.seen.includes(item.id)) continue
    for (const target of document.querySelectorAll<HTMLElement>(item.selector)) {
      if (!visible(target)) continue
      const host = hostFor(item, target)
      if (!host) continue
      destination.value = innerWidth > 1000 ? '#guide-rail' : host
      active.value = { item, target, host }
      target.classList.add('guide-target')
      return
    }
  }
}
function close() {
  if (!active.value) return
  const { item, target } = active.value
  mark(item.id)
  hide()
  target.focus({ preventScroll: true })
}
watch(() => [props.tick, props.ready, props.disabled, props.seen], check, { flush: 'post' })
</script>
<template>
  <Teleport v-if="ready && active" :to="destination">
    <aside class="guide-card" :class="'guide-' + side" aria-label="Подсказка">
      <div>
        <strong>ПОДСКАЗКА →</strong>
        <p>{{ active.item.message }}</p>
      </div>
      <button type="button" @click="close">Понятно</button>
    </aside>
  </Teleport>
</template>
