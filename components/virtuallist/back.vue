<template>
    <div class="vai-virtuallist" :style="{ height: `${height}px` }" @scroll="onScroll">
        <div class="phantom" :style="{ height: `${totalHeight}px` }"></div>
        <div class="content" :style="{ transform: `translateY(${offsetY}px)` }">
            <div v-for="(item, index) in visibleData" :key="getKey(item, startIndex + index)" class="item"
                :style="{ height: `${itemHeight}px` }">
                <slot :item="item" :index="startIndex + index">{{ item }}</slot>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts" generic="T extends object">
import { computed, ref } from 'vue'
import type { VirtualListProps } from '../types'

defineOptions({ name: 'VaiVirtualList' })

/**
 * 泛型组件：`T` 由 `data` 自动推导，插槽里的 `item` 会拿到精确类型。
 *
 * @example
 * <VaiVirtualList :data="users" :item-height="56">
 *   <template #default="{ item }">
 *     {{ item.name }}
 *   </template>
 * </VaiVirtualList>
 */
const {
    data,
    height = 600,
    itemHeight = 50,
    bufferSize = 5,
    itemKey
} = defineProps<VirtualListProps<T>>()

defineSlots<{
    /** 默认插槽：渲染单行内容 */
    default?: (props: { item: T; index: number }) => unknown
}>()

const scrollTop = ref<number>(0)

const startIndex = computed(() =>
    Math.max(0, Math.floor(scrollTop.value / itemHeight) - bufferSize)
)

const endIndex = computed(() =>
    Math.min(data.length - 1, Math.ceil((scrollTop.value + height) / itemHeight) + bufferSize)
)

const visibleData = computed<T[]>(() => data.slice(startIndex.value, endIndex.value + 1))

const offsetY = computed(() => startIndex.value * itemHeight)

const totalHeight = computed(() => data.length * itemHeight)

function onScroll (event: Event): void {
    const target = event.target as HTMLElement
    // 滚动事件频率远高于渲染频率，用 rAF 合并到每帧一次
    requestAnimationFrame(() => {
        scrollTop.value = target.scrollTop
    })
}

function getKey (item: T, index: number): string | number {
    if (typeof itemKey === 'function') return itemKey(item, index)
    // 未显式指定时默认取 `id` 字段，取不到则退回行索引
    const key = (itemKey ?? 'id') as keyof T
    const value = item[key] as string | number | undefined
    return value ?? index
}
</script>

<style scoped>
.vai-virtuallist {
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

.vai-virtuallist::-webkit-scrollbar-thumb:hover {
    background: #555;
}

.phantom {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: -1;
}

.content {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    will-change: transform;
}

.item {
    box-sizing: border-box;
}
</style>