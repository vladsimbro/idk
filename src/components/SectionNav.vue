<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
const props = defineProps<{ ready: boolean; tick: number }>()
const navigation = [
  ['steps', 'План установки'],
  ['settings', 'Настройки Windows'],
  ['extras', 'Программы'],
  ['maintenance', 'Очистка'],
  ['diagnostic', 'Комплектующие'],
  ['network', 'Доступ к ссылкам'],
]
const menu = ref<HTMLDetailsElement>()
const toggle = ref<HTMLElement>()
const open = ref(false)
const current = ref('steps')
const label = () => navigation.find(([id]) => id === current.value)?.[1] ?? 'План установки'
function close(focus = false) {
  if (menu.value) menu.value.open = false
  open.value = false
  if (focus && toggle.value?.getClientRects().length) toggle.value.focus()
}
function select(id: string) {
  const section = document.getElementById(id)
  if (id === 'network' || id === 'diagnostic') {
    const disclosure = section?.querySelector<HTMLDetailsElement>('.tool-disclosure')
    if (disclosure) disclosure.open = true
  }
  current.value = id
  close()
  void nextTick(() => {
    const heading = section?.querySelector<HTMLElement>('h2, summary')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus({ preventScroll: true })
  })
}
watch(
  () => props.tick,
  () => {
    let id = 'steps'
    const top = Math.min(150, innerHeight * 0.3)
    for (const [key] of navigation)
      if ((document.getElementById(key)?.getBoundingClientRect().top ?? Infinity) <= top) id = key
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
      const hash = location.hash.slice(1)
      if (navigation.some(([key]) => key === hash)) {
        const rect = document.getElementById(hash)?.getBoundingClientRect()
        if (rect && rect.bottom > 0 && rect.top < innerHeight) id = hash
      }
    }
    current.value = id
  },
)
</script>
<template>
  <aside class="sidebar">
    <a class="brand" href="#main" aria-label="FIRST BOOT, к началу"
      ><span class="brand-mark" aria-hidden="true">&gt;_</span> FIRST BOOT</a
    >
    <div class="nav-title">НАСТРОЙКА</div>
    <nav class="desktop-nav" aria-label="Разделы сайта">
      <a
        v-for="[id, text] in navigation.slice(0, 4)"
        :key="id"
        :href="'#' + id"
        :class="{ current: ready && current === id }"
        :aria-current="ready && current === id ? 'location' : undefined"
        @click="select(id)"
        >{{ text }}</a
      >
    </nav>
    <div class="nav-title nav-tools-title">ИНСТРУМЕНТЫ</div>
    <nav class="desktop-nav tool-nav" aria-label="Инструменты">
      <a
        v-for="[id, text] in navigation.slice(4)"
        :key="id"
        :href="'#' + id"
        :class="{ current: ready && current === id }"
        :aria-current="ready && current === id ? 'location' : undefined"
        @click="select(id)"
        >{{ text }}</a
      >
    </nav>
    <details ref="menu" class="mobile-nav" @toggle="open = menu?.open ?? false" @keydown.esc="close(true)">
      <summary
        ref="toggle"
        id="nav-toggle"
        role="button"
        :aria-expanded="ready ? open : undefined"
        aria-controls="quick"
      >
        Разделы сайта <span>{{ label() }} {{ open ? '▴' : '▾' }}</span>
      </summary>
      <nav id="quick" aria-label="Разделы сайта">
        <a
          v-for="[id, text] in navigation"
          :key="id"
          :href="'#' + id"
          :class="{ current: ready && current === id }"
          :aria-current="ready && current === id ? 'location' : undefined"
          @click="select(id)"
          >{{ text }}</a
        >
      </nav>
    </details>
    <div id="guide-rail"></div>
    <div class="side-bottom">Руководство · Windows 11 x64</div>
  </aside>
</template>
