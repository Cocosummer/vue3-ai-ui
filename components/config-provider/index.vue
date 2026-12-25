<template>
  <div
    v-if="scope === 'local'"
    v-bind="$attrs"
    class="vai-config-provider"
    :style="styleVars"
  >
    <slot />
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
import { computed, onBeforeMount, onBeforeUnmount, provide, reactive, readonly, watch } from 'vue'
import type {
  ConfigProviderContext,
  ConfigProviderEmits,
  ConfigProviderProps,
  VaiCssVars
} from '../types'
import { configProviderInjectionKey } from './context'
import {
  normalizeCssVarName,
  normalizeCssVarPair,
  normalizeCssVars,
  sortCssVars
} from './utils'

defineOptions({
  name: 'VaiConfigProvider',
  // local 模式需要把外部传入的 class/style 合并到包装节点；
  // global 模式不渲染包装节点，因此不自动透传属性。
  inheritAttrs: false
})

const { cssVars: cssVarsProp = {}, scope = 'local' } = defineProps<ConfigProviderProps>()
const emit = defineEmits<ConfigProviderEmits>()

/**
 * 运行时变量统一保存在这个响应式对象里：
 * - 模板中的 local 包装节点直接绑定它的排序快照；
 * - 组件方法修改它，触发视图更新和事件；
 * - 外部 cssVars prop 变化时，用新集合整体替换它。
 */
const state = reactive<VaiCssVars>(normalizeCssVars(cssVarsProp))

/** 稳定排序的快照，避免变量写入顺序不同导致 DOM 和 SSR 输出不一致 */
function snapshot(): VaiCssVars {
  return sortCssVars(state)
}

const styleVars = computed<VaiCssVars>(() => snapshot())

function emitChanged(): void {
  const next = snapshot()

  emit('update:cssVars', next)
  emit('css-vars-change', next)
}

/** 将 prop 的最新集合同步到内部状态；不触发运行时修改事件 */
function replaceFromProp(nextInput: unknown): void {
  const next = normalizeCssVars(nextInput)

  for (const name of Object.keys(state)) {
    if (!(name in next)) delete state[name]
  }

  for (const name of Object.keys(next)) {
    if (state[name] !== next[name]) state[name] = next[name]
  }
}

function getCssVar(name: string): string | undefined {
  const normalizedName = normalizeCssVarName(name)

  return normalizedName ? state[normalizedName] : undefined
}

function setCssVar(name: string, value: string): void {
  const pair = normalizeCssVarPair(name, value)

  if (!pair) return

  const [normalizedName, normalizedValue] = pair

  if (state[normalizedName] === normalizedValue) return

  state[normalizedName] = normalizedValue
  emitChanged()
}

function setCssVars(nextVars: VaiCssVars): void {
  const next = normalizeCssVars(nextVars)
  let changed = false

  for (const [name, value] of Object.entries(next)) {
    if (state[name] === value) continue
    state[name] = value
    changed = true
  }

  if (changed) emitChanged()
}

function removeCssVar(name: string): void {
  const normalizedName = normalizeCssVarName(name)

  if (!normalizedName || !(normalizedName in state)) return

  delete state[normalizedName]
  emitChanged()
}

function resetCssVars(): void {
  const names = Object.keys(state)

  if (names.length === 0) return

  for (const name of names) delete state[name]
  emitChanged()
}

const context: ConfigProviderContext = {
  cssVars: readonly(state) as Readonly<VaiCssVars>,
  getCssVar,
  setCssVar,
  setCssVars,
  removeCssVar,
  resetCssVars
}

provide(configProviderInjectionKey, context)
defineExpose(context)

/**
 * 受控输入：父级传入或深度修改 cssVars 时，以 prop 为准替换内部集合。
 * 运行时 setter 引起的修改会通过事件通知父级；父级若通过 v-model 回写，会自然对齐。
 */
watch(
  () => cssVarsProp,
  (next) => replaceFromProp(next),
  { deep: true }
)

/** 每个全局变量进入作用域前在根节点上的原始内联值，卸载或退出 global 时恢复 */
interface PreviousRootVar {
  value: string
  priority: string
}

const previousRootVars = new Map<string, PreviousRootVar>()
let mounted = false

function restoreRootVar(name: string, previous: PreviousRootVar): void {
  const rootStyle = document.documentElement.style

  if (previous.value) {
    rootStyle.setProperty(name, previous.value, previous.priority)
  } else {
    rootStyle.removeProperty(name)
  }
}

/** 将内部变量写入文档根节点；只处理运行时当前存在的变量 */
function applyGlobalVars(): void {
  if (!mounted || scope !== 'global' || typeof document === 'undefined') return

  const rootStyle = document.documentElement.style

  for (const [name, previous] of previousRootVars) {
    if (name in state) continue
    restoreRootVar(name, previous)
    previousRootVars.delete(name)
  }

  for (const [name, value] of Object.entries(state)) {
    if (!previousRootVars.has(name)) {
      previousRootVars.set(name, {
        value: rootStyle.getPropertyValue(name),
        priority: rootStyle.getPropertyPriority(name)
      })
    }

    rootStyle.setProperty(name, value)
  }
}

/** 退出 global 作用域或卸载时，把根节点恢复为进入前的状态 */
function clearGlobalVars(): void {
  if (typeof document === 'undefined') return

  for (const [name, previous] of previousRootVars) {
    restoreRootVar(name, previous)
  }

  previousRootVars.clear()
}

// 在浏览器挂载前写入全局变量，避免客户端应用首屏先按默认主题绘制再切换
onBeforeMount(() => {
  mounted = true
  if (scope === 'global') applyGlobalVars()
})

watch(
  [() => scope, () => ({ ...state })],
  () => {
    if (!mounted) return

    if (scope === 'global') {
      applyGlobalVars()
    } else {
      clearGlobalVars()
    }
  },
  { flush: 'post' }
)

onBeforeUnmount(() => {
  mounted = false
  clearGlobalVars()
})
</script>
