<template>
  <div ref="container" class="vue-widget-container" style="position: relative;">
    <div style="position: relative; z-index: 1;">
      <h3>Vue Widget</h3>
      <p>This is a Vue component inside a Web Component.</p>
      <div class="counter-controls">
        <button @click="decrement" class="btn-secondary">-1</button>
        <div class="count-display">Count is {{ count }}</div>
        <button @click="increment" class="btn-primary">+1</button>
      </div>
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
import { sharedStateQueue, eventBus } from '@mfe/shared'

const count = ref(sharedStateQueue.getState())
const container = ref(null)
let unsubscribe

onMounted(() => {
  // 1. Listeners
  unsubscribe = sharedStateQueue.subscribe((newCount) => {
    count.value = newCount
  })
})

onUnmounted(() => {
  if (unsubscribe) unsubscribe()
})

const increment = () => {
  eventBus.emit('MFE_COUNT_REQUEST', {
    framework: 'Vue',
    type: 'INCREMENT'
  })
}

const decrement = () => {
  eventBus.emit('MFE_COUNT_REQUEST', {
    framework: 'Vue',
    type: 'DECREMENT'
  })
}
</script>

<style>
@import '@mfe/shared/theme.css';

.vue-widget-container {
  padding: var(--card-padding);
  font-family: inherit;
  color: var(--text-primary);
  text-align: left;
  position: relative;
  transition: all 0.5s ease;
  border-radius: 12px;
}

.vue-widget-container.is-glowing {
  box-shadow: inset 0 0 50px rgba(66, 184, 131, 0.3), 0 0 20px rgba(66, 184, 131, 0.4);
  background: rgba(66, 184, 131, 0.05) !important;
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

.counter-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.count-display {
  font-weight: 600;
}

button {
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  color: white;
  transition: all 0.3s ease;
}

.btn-primary { background: #42b883; }
.btn-secondary { background: rgba(66, 184, 131, 0.1); color: #42b883; border: 1px solid #42b883; }

button:hover {
  filter: brightness(1.1);
  transform: translateY(-2px);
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
