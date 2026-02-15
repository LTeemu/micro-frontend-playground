<template>
  <div class="metrics-chart">
    <div class="chart-container">
      <div class="chart-bar">
        <div 
          class="chart-fill"
          :style="{
            width: `${percentage}%`,
            background: getColor(metrics.value)
          }"
        />
      </div>
      <p class="chart-label">{{ metrics.value }}/100</p>
    </div>
    
    <div class="metrics-info">
      <p v-if="metrics.history.length > 0">
        📈 {{ metrics.history.length }} data points
      </p>
      <p v-if="metrics.alerts.length > 0" style="color: var(--accent-primary)">
        🚨 {{ metrics.alerts.length }} alert{{ metrics.alerts.length !== 1 ? 's' : '' }}
      </p>
    </div>

    <div v-if="metrics.alerts.length > 0" class="alerts-list">
      <h4>Recent Alerts:</h4>
      <ul>
        <li v-for="alert in metrics.alerts.slice(-3)" :key="alert.id">
          <span :style="{ color: alert.severity === 'critical' ? '#ff6b6b' : '#ffd93d' }">
            {{ alert.message }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { sharedMetricsQueue, type MetricsState } from '@mfe/shared'

const metrics = ref<MetricsState>(sharedMetricsQueue.getState())

const percentage = () => (metrics.value.value / 100) * 100

const getColor = (value: number) => {
  if (value > 80) return '#ff6b6b' // red
  if (value > 60) return '#ffd93d' // yellow
  return '#51cf66' // green
}

onMounted(() => {
  const unsubscribe = sharedMetricsQueue.subscribe((newMetrics) => {
    metrics.value = newMetrics
  })
  
  // Return cleanup
  return unsubscribe
})
</script>

<style scoped>
.metrics-chart {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.chart-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.chart-bar {
  width: 100%;
  height: 30px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.chart-fill {
  height: 100%;
  transition: width 0.3s ease, background 0.3s ease;
}

.chart-label {
  text-align: center;
  font-weight: bold;
  font-size: 1.1rem;
  margin: 0;
}

.metrics-info {
  text-align: center;
  opacity: 0.7;
  font-size: 0.9rem;
}

.metrics-info p {
  margin: 0.25rem 0;
}

.alerts-list {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  padding: 0.75rem;
  font-size: 0.85rem;
}

.alerts-list h4 {
  margin: 0 0 0.5rem 0;
  opacity: 0.8;
}

.alerts-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.alerts-list li {
  padding: 0.25rem 0;
}
</style>
