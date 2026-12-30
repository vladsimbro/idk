<script setup lang="ts">
defineProps<{
  completed: number
  total: number
  progress: number
  nextTitle?: string
  nextId?: string
  ready: boolean
}>()
defineEmits<{ next: [] }>()
</script>
<template>
  <section class="progress" aria-label="Прогресс настройки">
    <div class="progress-label">
      <span>Выполнено</span><strong>{{ completed }} из {{ total }}</strong>
    </div>
    <div class="progress-value" aria-hidden="true">{{ progress }}%</div>
    <div
      id="bar"
      role="progressbar"
      aria-label="Прогресс установки"
      :aria-valuenow="progress"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span v-for="i in total" :key="i" :class="{ filled: i <= completed }"></span>
    </div>
    <a
      v-if="nextTitle"
      class="link primary next-step"
      :href="'#step-' + nextId"
      @click="ready && ($event.preventDefault(), $emit('next'))"
    >
      Продолжить →
    </a>
    <p v-else class="progress-complete">Все обязательные проверки завершены.</p>
  </section>
</template>
