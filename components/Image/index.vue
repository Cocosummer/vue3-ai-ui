<template>
    <div ref="containerRef" class="smart-image" :style="ratio ? { aspectRatio: String(ratio) } : undefined">
        <img v-if="imageSrc" :src="imageSrc" :alt="alt" decoding="async" :class="{ 'is-loaded': isLoaded }"
            @load="onImageLoad" />
        <div v-else class="placeholder" />
    </div>
</template>

<script setup lang="ts">
import { useSmartImage } from './useSmartImage'
import type { ImageProps } from '../types'

defineOptions({ name: 'VaiImage' })

// Props 必须来自 ../types 中「已导出」的接口，不能在这里声明私有 interface：
// 私有接口会被 SFC 生成的 d.ts 引用到，却无法从 index.vue.d.ts 里被命名，
// 于是 index.ts 中 `export const VaiImage = withInstall(...)` 的声明产出会报 TS4023。
const props = withDefaults(defineProps<ImageProps>(), {
    alt: '',
    ratio: undefined,
    widthSteps: undefined,
})

const { containerRef, imageSrc, isLoaded, onImageLoad } = useSmartImage({
    baseUrl: props.baseUrl,
    widthSteps: props.widthSteps,
})
</script>

<style scoped>
.smart-image {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
    /* ratio prop 存在时会被内联样式覆盖 */
    background: #f3f3f3;
    overflow: hidden;
}

.smart-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    opacity: 0;
    transition: opacity 0.2s ease;
}

.smart-image img.is-loaded {
    opacity: 1;
}

.placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: shimmer 1.2s infinite;
}

@keyframes shimmer {
    to {
        background-position: -200% 0;
    }
}
</style>