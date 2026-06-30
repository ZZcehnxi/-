<template>
  <div class="stat-card tq-card" :style="{ '--accent': color }">
    <div class="icon">
      <el-icon><component :is="icon" /></el-icon>
    </div>
    <div class="info">
      <div class="value">{{ display }}</div>
      <div class="label">{{ label }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, default: '' },
  value: { type: [Number, String], default: 0 },
  icon: { type: String, default: 'DataLine' },
  color: { type: String, default: '#0f766e' },
  suffix: { type: String, default: '' }
})

const display = computed(() => {
  const v = props.value ?? 0
  return `${v}${props.suffix}`
})
</script>

<style scoped lang="scss">
.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(31, 41, 55, 0.1);
}
.icon {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 14%, #fff);
}
.value {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
}
.label {
  color: #8a93a6;
  font-size: 13px;
  margin-top: 4px;
}
</style>
