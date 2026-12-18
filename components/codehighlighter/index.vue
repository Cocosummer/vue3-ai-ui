<template>
  <div class="vai-code-highlighter" :class="`vai-code-highlighter--${theme}`">
    <div v-if="showHeader" class="code-header">
      <span class="code-language">{{ language }}</span>
      <div class="code-actions">
        <button @click="copyCode" class="action-btn" :class="{ 'is-copied': copied }">
          {{ copied ? '✓ 已复制' : '📋 复制' }}
        </button>
      </div>
    </div>
    
    <div class="code-container" :class="{ 'show-line-numbers': showLineNumbers }">
      <div v-if="showLineNumbers" class="line-numbers">
        <div v-for="n in lineCount" :key="n" class="line-number">{{ n }}</div>
      </div>
      
      <pre class="code-content"><code :class="`language-${language}`" v-html="highlightedCode"></code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CodeHighlighterProps } from '../types'

defineOptions({ name: 'VaiCodeHighlighter' })

const {
  code,
  language = 'javascript',
  showHeader = true,
  showLineNumbers = true,
  theme = 'dark'
} = defineProps<CodeHighlighterProps>()

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

const lineCount = computed(() => code.split('\n').length)

const highlightedCode = computed(() => highlightSyntax(code, language))

async function copyCode(): Promise<void> {
  try {
    if (!navigator.clipboard) {
      throw new Error('当前环境不支持 Clipboard API')
    }
    await navigator.clipboard.writeText(code)
    copied.value = true
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    console.error('复制失败:', error)
  }
}

/** 极简语法高亮：按语言套用一组正则，把片段包成带 class 的 span */
function highlightSyntax(source: string, lang: string): string {
  let highlighted = source

  if (lang === 'javascript' || lang === 'typescript') {
    highlighted = highlighted.replace(
      /\b(const|let|var|function|return|if|else|for|while|class|import|export|from|async|await|try|catch)\b/g,
      '<span class="keyword">$1</span>'
    )
    highlighted = highlighted.replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span class="string">$&</span>')
    highlighted = highlighted.replace(/\/\/.*/g, '<span class="comment">$&</span>')
    highlighted = highlighted.replace(/\/\*[\s\S]*?\*\//g, '<span class="comment">$&</span>')
    highlighted = highlighted.replace(/\b\d+\b/g, '<span class="number">$&</span>')
  } else if (lang === 'python') {
    highlighted = highlighted.replace(
      /\b(def|class|import|from|return|if|else|for|while|try|except|with|as)\b/g,
      '<span class="keyword">$1</span>'
    )
    highlighted = highlighted.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '<span class="string">$&</span>')
    highlighted = highlighted.replace(/#.*/g, '<span class="comment">$&</span>')
    highlighted = highlighted.replace(/\b\d+\b/g, '<span class="number">$&</span>')
  } else if (lang === 'html') {
    highlighted = highlighted.replace(/&lt;(\/?[\w-]+)/g, '&lt;<span class="tag">$1</span>')
    highlighted = highlighted.replace(/([\w-]+)=/g, '<span class="attr">$1</span>=')
    highlighted = highlighted.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '<span class="string">$&</span>')
  } else if (lang === 'css') {
    highlighted = highlighted.replace(/([.#]?[\w-]+)\s*\{/g, '<span class="selector">$1</span> {')
    highlighted = highlighted.replace(/([\w-]+):/g, '<span class="property">$1</span>:')
    highlighted = highlighted.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '<span class="string">$&</span>')
    highlighted = highlighted.replace(/\/\*.+?\*\//g, '<span class="comment">$&</span>')
  }

  return highlighted
}
</script>

<style scoped>
.vai-code-highlighter {
  /* 默认深色主题；theme="light" 时由下面的类覆盖这组变量 */
  --vai-code-bg: #282c34;
  --vai-code-header-bg: #21252b;
  --vai-code-border: #181a1f;
  --vai-code-text: #abb2bf;
  --vai-code-muted: #5c6370;
  --vai-code-button-bg: rgba(255, 255, 255, 0.05);
  --vai-code-button-hover-bg: rgba(255, 255, 255, 0.1);
  --vai-code-button-hover-text: #61afef;
  --vai-code-copied: #98c379;
  --vai-code-scrollbar-thumb: #3e4451;
  --vai-code-keyword: #c678dd;
  --vai-code-string: #98c379;
  --vai-code-comment: #5c6370;
  --vai-code-number: #d19a66;
  --vai-code-tag: #e06c75;
  --vai-code-attr: #d19a66;
  --vai-code-selector: #e5c07b;
  --vai-code-property: #61afef;
  --vai-code-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

  background: var(--vai-code-bg);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--vai-code-shadow);
}

.vai-code-highlighter--light {
  --vai-code-bg: #fafafa;
  --vai-code-header-bg: #f0f0f0;
  --vai-code-border: #d9d9d9;
  --vai-code-text: #383a42;
  --vai-code-muted: #a0a1a7;
  --vai-code-button-bg: rgba(0, 0, 0, 0.04);
  --vai-code-button-hover-bg: rgba(0, 0, 0, 0.08);
  --vai-code-button-hover-text: #4078f2;
  --vai-code-copied: #50a14f;
  --vai-code-scrollbar-thumb: #c7c7c7;
  --vai-code-keyword: #a626a4;
  --vai-code-string: #50a14f;
  --vai-code-comment: #a0a1a7;
  --vai-code-number: #986801;
  --vai-code-tag: #e45649;
  --vai-code-attr: #986801;
  --vai-code-selector: #e45649;
  --vai-code-property: #4078f2;
  --vai-code-shadow: 0 0 0 1px #d9d9d9, 0 4px 12px rgba(0, 0, 0, 0.08);
}

.code-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--vai-code-header-bg);
  border-bottom: 1px solid var(--vai-code-border);
}

.code-language {
  font-size: 12px;
  font-weight: 600;
  color: var(--vai-code-text);
  text-transform: uppercase;
}

.code-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 4px 12px;
  font-size: 12px;
  color: var(--vai-code-text);
  background: var(--vai-code-button-bg);
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.action-btn:hover {
  background: var(--vai-code-button-hover-bg);
  color: var(--vai-code-button-hover-text);
}

.action-btn.is-copied {
  color: var(--vai-code-copied);
}

.code-container {
  display: flex;
  overflow-x: auto;
}

.code-container::-webkit-scrollbar {
  height: 8px;
}

.code-container::-webkit-scrollbar-track {
  background: var(--vai-code-header-bg);
}

.code-container::-webkit-scrollbar-thumb {
  background: var(--vai-code-scrollbar-thumb);
  border-radius: 4px;
}

.line-numbers {
  flex-shrink: 0;
  padding: 16px 0;
  background: var(--vai-code-header-bg);
  border-right: 1px solid var(--vai-code-border);
  user-select: none;
}

.line-number {
  padding: 0 16px;
  font-family: 'Monaco', 'Menlo', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vai-code-muted);
  text-align: right;
}

.code-content {
  flex: 1;
  margin: 0;
  padding: 16px;
  font-family: 'Monaco', 'Menlo', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vai-code-text);
  background: transparent;
  overflow-x: auto;
}

.code-content code {
  display: block;
  white-space: pre;
}

/* 语法高亮颜色 */
:deep(.keyword) {
  color: var(--vai-code-keyword);
  font-weight: 600;
}

:deep(.string) {
  color: var(--vai-code-string);
}

:deep(.comment) {
  color: var(--vai-code-comment);
  font-style: italic;
}

:deep(.number) {
  color: var(--vai-code-number);
}

:deep(.tag) {
  color: var(--vai-code-tag);
}

:deep(.attr) {
  color: var(--vai-code-attr);
}

:deep(.selector) {
  color: var(--vai-code-selector);
}

:deep(.property) {
  color: var(--vai-code-property);
}
</style>
