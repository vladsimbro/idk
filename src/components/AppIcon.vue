<script setup lang="ts">
import { computed } from 'vue'
import { Cpu, ShieldCheck, Globe, Gamepad2, Terminal } from 'lucide-vue-next'
const props = defineProps<{ title: string }>()
const icon = computed(() =>
  /драйвер|gpu|hwinfo|afterburner/i.test(props.title)
    ? Cpu
    : /windows|проверка|питание|автозагрузка/i.test(props.title)
      ? ShieldCheck
      : /chrome|firefox|happ/i.test(props.title)
        ? Globe
        : /steam|epic|xbox|игров/i.test(props.title)
          ? Gamepad2
          : Terminal,
)
</script>
<template>
  <component :is="icon" class="app-icon" :size="20" :stroke-width="1.6" aria-hidden="true" />
</template>
