<template>
  <div class="vai-attachments">
    <input
      ref="fileInput"
      type="file"
      :multiple="multiple"
      :accept="accept"
      @change="handleFileChange"
      style="display: none"
    />
    
    <div class="attachments-list" v-if="fileList.length > 0">
      <div v-for="(file, index) in fileList" :key="index" class="attachment-item">
        <div class="item-icon">{{ getFileIcon(file.name) }}</div>
        <div class="item-info">
          <div class="item-name">{{ file.name }}</div>
          <div class="item-size">{{ formatFileSize(file.size) }}</div>
        </div>
        <button @click="removeFile(index)" class="item-remove">×</button>
      </div>
    </div>
    
    <div class="attachments-actions">
      <button @click="selectFiles" class="action-btn" :disabled="disabled">
        <span class="btn-icon">📎</span>
        <span>{{ buttonText }}</span>
      </button>
      <div v-if="tip" class="action-tip">{{ tip }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import type { AttachmentsEmits, AttachmentsProps } from '../types'

defineOptions({ name: 'VaiAttachments' })

const {
  modelValue,
  multiple = true,
  accept = '*',
  maxSize = 10 * 1024 * 1024,
  maxCount = 5,
  buttonText = '添加附件',
  tip = '',
  disabled = false
} = defineProps<AttachmentsProps>()

const emit = defineEmits<AttachmentsEmits>()

const fileInput = useTemplateRef<HTMLInputElement>('fileInput')

/** 内部副本：对外通过 v-model 双向同步，不直接改父级数组 */
const fileList = ref<File[]>([])

watch(
  () => modelValue,
  (value) => {
    fileList.value = value ?? []
  },
  { immediate: true }
)

function emitChange(): void {
  emit('update:modelValue', fileList.value)
  emit('change', fileList.value)
}

function selectFiles(): void {
  fileInput.value?.click()
}

function handleFileChange(event: Event): void {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])

  if (fileList.value.length + files.length > maxCount) {
    alert(`最多只能上传 ${maxCount} 个文件`)
    input.value = ''
    return
  }

  const validFiles = files.filter((file) => {
    if (file.size > maxSize) {
      alert(`文件 ${file.name} 超过大小限制`)
      return false
    }
    return true
  })

  fileList.value = [...fileList.value, ...validFiles]
  emitChange()

  input.value = ''
}

function removeFile(index: number): void {
  fileList.value.splice(index, 1)
  emitChange()
}

function getFileIcon(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? ''
  const icons: Record<string, string> = {
    pdf: '📄',
    doc: '📝',
    docx: '📝',
    xls: '📊',
    xlsx: '📊',
    ppt: '📈',
    pptx: '📈',
    zip: '📦',
    rar: '📦',
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️',
    gif: '🖼️',
    mp4: '🎬',
    mp3: '🎵',
    txt: '📃'
  }
  return icons[ext] ?? '📎'
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}
</script>

<style scoped>
.vai-attachments {
  padding: 12px;
  background: var(--vai-fill-color-light);
  border-radius: 8px;
}

.attachments-list {
  margin-bottom: 12px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #fff;
  border: 1px solid var(--vai-border-color-lighter);
  border-radius: 6px;
  margin-bottom: 8px;
  transition: all 0.3s;
}

.attachment-item:hover {
  border-color: var(--vai-color-primary);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
}

.item-icon {
  font-size: 24px;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 14px;
  color: var(--vai-text-color-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-size {
  font-size: 12px;
  color: var(--vai-text-color-secondary);
  margin-top: 2px;
}

.item-remove {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: var(--vai-text-color-placeholder);
  background: none;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.item-remove:hover {
  color: var(--vai-color-danger);
  background: var(--vai-fill-color-light);
}

.attachments-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 14px;
  color: var(--vai-color-primary);
  background: #fff;
  border: 1px dashed var(--vai-color-primary);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.action-btn:hover {
  background: var(--vai-color-primary-light-9);
  border-color: var(--vai-color-primary);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 16px;
}

.action-tip {
  font-size: 12px;
  color: var(--vai-text-color-secondary);
}
</style>
