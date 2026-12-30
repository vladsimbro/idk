<script setup lang="ts">
defineProps<{ notice?: { id: number; title: string; message: string; undo?: () => void }; version: string }>()
defineEmits<{ undo: []; dismiss: []; refresh: []; later: [] }>()
</script>
<template>
  <div id="fb-notices">
    <div v-if="version" class="fb-notice update-notice">
      <div role="status">
        <strong>Доступно обновление сайта</strong>
        <p>Доступна версия {{ version }}</p>
      </div>
      <div class="links">
        <button class="primary" type="button" @click="$emit('refresh')">Обновить</button
        ><button type="button" @click="$emit('later')">Позже</button>
      </div>
    </div>
    <div role="status" aria-live="polite" aria-atomic="true">
      <Transition name="fade"
        ><div v-if="notice" :key="notice.id" class="fb-notice">
          <strong>{{ notice.title }}</strong>
          <p>{{ notice.message }}</p>
          <div v-if="notice.undo" class="links">
            <button type="button" class="primary" @click="$emit('undo')">Отменить</button
            ><button type="button" @click="$emit('dismiss')">Закрыть</button>
          </div>
        </div></Transition
      >
    </div>
  </div>
</template>
