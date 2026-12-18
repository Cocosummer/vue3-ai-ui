<template>
  <div class="vai-tree">
    <TreeNode
      v-for="node in data"
      :key="node.id"
      :node="node"
      :show-checkbox="showCheckbox"
      @node-click="handleNodeClick"
    />
  </div>
</template>

<script setup lang="ts">
import TreeNode from './TreeNode.vue'
import type { TreeEmits, TreeProps, VaiTreeNode } from '../types'

defineOptions({ name: 'VaiTree' })

const { data = [], showCheckbox = false } = defineProps<TreeProps>()
const emit = defineEmits<TreeEmits>()

/** 各层级节点事件统一冒泡到这里，再向使用方抛出一次 */
function handleNodeClick(node: VaiTreeNode): void {
  emit('node-click', node)
}
</script>

<style scoped>
.vai-tree { font-size: 14px; color: var(--vai-text-color-regular); }
</style>
