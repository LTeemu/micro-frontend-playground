<template>
  <div class="vue-widget" style="position: relative;">
    <div style="position: relative; z-index: 1;">
      <h3>Vue Widget</h3>
      <p>This is a Vue component inside a Web Component.</p>
      <button @click="increment">Count is {{ count }}</button>
    </div>
    <div class="framework-watermark">
      <svg viewBox="0 0 256 221" xmlns="http://www.w3.org/2000/svg">
        <path fill="#41B883" d="M204.8 0H256L128 220.8 0 0h51.2L128 132.5 204.8 0z"/>
        <path fill="#35495E" d="M0 0l128 220.8L256 0h-51.2L128 132.5 51.2 0z"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { sharedStore } from '@mfe/shared'

const count = ref(sharedStore.getCount())
let unsubscribe

onMounted(() => {
  unsubscribe = sharedStore.subscribe((newCount) => {
    count.value = newCount
  })
})

onUnmounted(() => {
  if (unsubscribe) unsubscribe()
})

const increment = () => sharedStore.increment()
</script>

<style>
@import '@mfe/shared/theme.css';

.vue-widget {
  padding: var(--card-padding);
  font-family: inherit;
  color: var(--text-primary);
  text-align: left;
  position: relative;
  --wm-svg-size: 80%;
}
h3 {
  color: #42b883; 
  margin-bottom: 1rem;
  font-size: 1.25rem;
}
p {
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}
button {
  padding: 0.75rem 1.5rem;
  background: #42b883;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  color: white;
  transition: var(--transition-smooth);
}
button:hover {
  filter: brightness(1.1);
  transform: scale(1.02);
}

.framework-watermark {
  position: absolute;
  bottom: 15px;
  right: 15px;
  width: 110px;
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: var(--wm-opacity, 0.3);
  pointer-events: none;
  z-index: 0;
  transform: rotate(var(--wm-rotate, -15deg)) scale(var(--wm-scale, 1));
  transition: var(--transition-smooth);
}

.framework-watermark svg {
  width: var(--wm-svg-size, 80%);
  height: auto;
  max-height: var(--wm-svg-size, 80%);
  filter: drop-shadow(0 0 10px rgba(0, 0, 0, 0.1));
}
</style>
