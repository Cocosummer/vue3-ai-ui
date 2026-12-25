/**
 * 全局组件类型声明
 *
 * 组件库通过 `app.use(VaiUI)` 全局注册，这里补齐 `GlobalComponents`，
 * 让使用方在模板里写 `<vai-button>` 时也能获得 Props / Emits 校验与补全。
 *
 * 注意：本文件必须是「有导出」的模块（末尾 `export {}`），
 * 并且在 components/index.ts 里以 `import './global'` 引入，
 * 否则打包出的 dist/types/index.d.ts 不会引用它，增强会失效。
 */
import type VaiButton from './button/index.vue'
import type VaiConfigProvider from './config-provider/index.vue'
import type VaiTree from './tree/index.vue'
import type VaiDatePicker from './datepicker/index.vue'
import type VaiPageHeader from './pageheader/index.vue'
import type VaiAiChat from './aichat/index.vue'
import type VaiVirtualList from './virtuallist/index.vue'
import type VaiSkeleton from './skeleton/index.vue'
import type VaiTypingBubble from './typingbubble/index.vue'
import type VaiThinkProcess from './thinkprocess/index.vue'
import type VaiAttachments from './attachments/index.vue'
import type VaiSuggestion from './suggestion/index.vue'
import type VaiFileCard from './filecard/index.vue'
import type VaiCodeHighlighter from './codehighlighter/index.vue'
import type VaiImage from './Image/index.vue'

declare module 'vue' {
  export interface GlobalComponents {
    VaiButton: typeof VaiButton
    VaiConfigProvider: typeof VaiConfigProvider
    VaiTree: typeof VaiTree
    VaiDatePicker: typeof VaiDatePicker
    VaiPageHeader: typeof VaiPageHeader
    VaiAiChat: typeof VaiAiChat
    VaiVirtualList: typeof VaiVirtualList
    VaiSkeleton: typeof VaiSkeleton
    VaiTypingBubble: typeof VaiTypingBubble
    VaiThinkProcess: typeof VaiThinkProcess
    VaiAttachments: typeof VaiAttachments
    VaiSuggestion: typeof VaiSuggestion
    VaiFileCard: typeof VaiFileCard
    VaiCodeHighlighter: typeof VaiCodeHighlighter
    VaiImage: typeof VaiImage
  }
}

export {}
