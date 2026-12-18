<template>
  <div class="tree-node">
    <div class="node-content" @click="handleClick">
      <span class="expand" @click.stop="toggleExpand">
        <span v-if="hasChildren">{{ expanded ? '▼' : '▶' }}</span>
      </span>
      <input v-if="showCheckbox" type="checkbox" @click.stop />
      <span class="label">{{ node.label }}</span>
    </div>
    <div v-if="expanded && hasChildren" class="children">
      <TreeNode
        v-for="child in node.children ?? []"
        :key="child.id"
        :node="child"
        :show-checkbox="showCheckbox"
        @node-click="emit('node-click', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TreeNodeEmits, TreeNodeProps } from '../types'

defineOptions({ name: 'TreeNode' })

const { node, showCheckbox = false } = defineProps<TreeNodeProps>()
const emit = defineEmits<TreeNodeEmits>()

const expanded = ref(false)

const hasChildren = computed(() => (node.children?.length ?? 0) > 0)

function toggleExpand(): void {
  if (!hasChildren.value) return
  expanded.value = !expanded.value
}

function handleClick(): void {
  emit('node-click', node)
}
</script>

<style scoped>
.tree-node { white-space: nowrap; }
.node-content {
  display: flex;
  align-items: center;
  height: 32px;
  padding-right: 8px;
  cursor: pointer;
}
.node-content:hover { background: var(--vai-fill-color-light); }
.expand {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 12px;
  cursor: pointer;
}
.label { padding: 0 8px; font-size: 14px; }
.children { padding-left: 20px; }
</style>
