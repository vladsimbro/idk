<script setup lang="ts">
import { computed } from 'vue'
import {
  Cpu,
  ShieldCheck,
  Globe,
  Gamepad2,
  Terminal,
  Monitor,
  Power,
  ListStart,
  Layers,
  Video,
} from 'lucide-vue-next'
const props = defineProps<{ title: string }>()
const icon = computed(() => {
  const title = props.title
  if (/частота монитора/i.test(title)) return Monitor
  if (/автозагрузка/i.test(title)) return ListStart
  if (/питание/i.test(title)) return Power
  if (/фоновые приложения/i.test(title)) return Layers
  if (/запись игр/i.test(title)) return Video
  if (/драйвер|gpu|hwinfo|afterburner/i.test(title)) return Cpu
  if (/windows|проверка/i.test(title)) return ShieldCheck
  if (/chrome|firefox|happ|brave/i.test(title)) return Globe
  if (/steam|epic|xbox|игров|gog|ea app/i.test(title)) return Gamepad2
  return Terminal
})
</script>
<template>
  <component :is="icon" class="app-icon" :size="20" :stroke-width="1.6" aria-hidden="true" />
</template>
