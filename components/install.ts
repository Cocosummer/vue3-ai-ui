import type { App } from 'vue'

import VaiButton from './button'
import VaiConfigProvider from './config-provider'
import VaiTree from './tree'
import VaiDatePicker from './datepicker'
import VaiPageHeader from './pageheader'
import VaiAiChat from './aichat'
import VaiVirtualList from './virtuallist'
import VaiSkeleton from './skeleton'
import VaiTypingBubble from './typingbubble'
import VaiThinkProcess from './thinkprocess'
import VaiAttachments from './attachments'
import VaiSuggestion from './suggestion'
import VaiFileCard from './filecard'
import VaiCodeHighlighter from './codehighlighter'
import VaiImage from './Image'

/**
 * 全部组件，仅供全量安装使用。
 *
 * 这个模块只有使用方 `import VaiUI from 'vue3-ai-ui'`（或显式使用
 * `install` / `components`）时才会被求值。按需引入单个组件时，打包器
 * 会沿着根入口的 `export { VaiButton } from './button'` 只保留对应模块。
 */
export const components = [
  VaiButton,
  VaiConfigProvider,
  VaiTree,
  VaiDatePicker,
  VaiPageHeader,
  VaiAiChat,
  VaiVirtualList,
  VaiSkeleton,
  VaiTypingBubble,
  VaiThinkProcess,
  VaiAttachments,
  VaiSuggestion,
  VaiFileCard,
  VaiCodeHighlighter,
  VaiImage
]

/** 全量安装：`app.use(VaiUI)` */
export const install = (app: App): void => {
  components.forEach((component) => {
    app.use(component)
  })
}

const VaiUI = {
  install,
  version: '1.0.0'
}

export default VaiUI
