<template>
  <button :class="classList" :disabled="disabled || loading" @click="handleClick">
    <span v-if="loading" class="loading">⟳</span>
    <slot></slot>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ButtonEmits, ButtonProps } from '../types'

defineOptions({ name: 'VaiButton' })

/**
 * 响应式 Props 解构（Vue 3.5+）：
 * 解构出的变量仍然跟随 props 更新，默认值直接写在解构里，
 * 类型上也会自动去掉 `undefined`，无需 `props.type ?? 'default'` 兜底。
 */
const {
  type = 'default',
  size = 'default',
  disabled = false,
  loading = false
} = defineProps<ButtonProps>()

const emit = defineEmits<ButtonEmits>()

const classList = computed(() => [
  'vai-btn',
  `vai-btn-${type}`,
  `vai-btn-${size}`,
  { 'is-disabled': disabled, 'is-loading': loading }
])

function handleClick (event: MouseEvent): void {
  if (disabled || loading) return
  emit('click', event)
}
</script>

<style scoped>
.vai-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  background: #fff;
  border: 1px solid var(--vai-border-color);
  border-radius: 4px;
  color: var(--vai-text-color-regular);
  transition: all 0.3s;
}

.vai-btn:hover {
  color: var(--vai-color-primary);
  border-color: var(--vai-color-primary);
}

.vai-btn-primary {
  background: var(--vai-color-primary);
  color: #fff;
  border-color: var(--vai-color-primary);
}

.vai-btn-success {
  background: var(--vai-color-success);
  color: #fff;
  border-color: var(--vai-color-success);
}

.vai-btn-warning {
  background: var(--vai-color-warning);
  color: #fff;
  border-color: var(--vai-color-warning);
}

.vai-btn-danger {
  background: var(--vai-color-danger);
  color: #fff;
  border-color: var(--vai-color-danger);
}

.vai-btn-info {
  background: var(--vai-color-info);
  color: #fff;
  border-color: var(--vai-color-info);
}

.vai-btn-large {
  padding: 12px 20px;
  font-size: 16px;
}

.vai-btn-small {
  padding: 5px 12px;
  font-size: 12px;
}

.vai-btn.is-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.loading {
  display: inline-block;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}
</style>
