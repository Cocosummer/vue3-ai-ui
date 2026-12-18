<template>
    <div class="vai-virtualList" :style="{ height: `${height}px` }" @scroll="scrollHanle">
        <div class="phantom" :style="{ height: `${totalHeight}px` }"></div>
        <div class="content" :style="{ transform: `translateY(${offsetY}px)` }">
            <div v-for="(item, index) in visibleData" :key="getKey(item, startIndex + index)">
                <slot :item="item" :index="startIndex + index">{{ item }}</slot>
            </div>
        </div>
    </div>

</template>
<script setup lang="ts" generic="T extends object">
import { computed, ref, onBeforeUnmount } from 'vue';
import type { VirtualListProps } from '../types'
//编译宏: defineOptions、defineProps、defineSlots
defineOptions({
    name: 'VaiVirtualList',
    inheritAttrs: false,
})
/**
 * 声明式类型推导 + 响应式Props解构
 */
const {
    data,
    height = 600,
    itemHeight = 50,
    bufferSize = 5,
    itemKey
} = defineProps<VirtualListProps<T>>()

/**
 * 纯类型的编译宏:为插槽函数声明类型,纯类型声明，无运行时开销;
 * 
 * Vue 的插槽在运行时本身就是函数,defineSlots 是类型声明，
 * 类型必须如实映射运行时的真实结构，否则类型和运行时就会脱节;
 * */
defineSlots<{
    /** 默认插槽：渲染单行内容 */
    default?: (props: { item: T, index: number }) => unknown
}>()

const scrollTop = ref(0)

const startIndex = computed(() => Math.max(0, Math.floor(scrollTop.value / itemHeight) - bufferSize))

const endIndex = computed(() => { return Math.min(data.length - 1, Math.ceil((scrollTop.value + height) / itemHeight) + 5) })

const totalHeight = computed(() => data.length * itemHeight)

const visibleData = computed(() => { const result = data.slice(startIndex.value, endIndex.value + 1); console.log(result); return result })

const offsetY = computed(() => startIndex.value * itemHeight)

let animationId = 0
const scrollHanle = (ev: Event) => {
    const target = ev.target as HTMLElement
    requestAnimationFrame(() => {
        scrollTop.value = target.scrollTop
    })
}

const getKey = (item: T, index: number): string | number => {
    const key = (itemKey ?? 'id') as keyof T
    const value = item[key] as number | string | undefined
    return value ?? index
}

onBeforeUnmount(() => {
    if (animationId)
        cancelAnimationFrame(animationId)
})
</script>
<style scoped>
.vai-virtualList {
    position: relative;
    overflow-y: auto;
    overflow-x: hidden;
}

.vai-virtuallist::-webkit-scrollbar {
    width: 8px;
}

.vai-virtuallist::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
}

.vai-virtuallist::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 4px;
}

.phantom {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    z-index: -1;
}
</style>