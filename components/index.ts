/**
 * 组件库根入口。
 *
 * 这里的每一条 `export ... from './xxx'` 都是「转发」而不是在根模块里
 * 调用 `withInstall`，因此每个组件都会被打包成独立模块：
 *
 * - 全量安装：`import VaiUI from 'vue3-ai-ui'` + `app.use(VaiUI)`
 * - 按需安装：`app.use(VaiButton)`
 * - 按需引入：`import { VaiButton } from 'vue3-ai-ui'`
 *
 * 按需引入能生效的关键是构建产物保留模块结构（preserveModules），
 * 配合 package.json 的 sideEffects 只声明 CSS 有副作用，打包器就可以
 * 安全地丢弃没有被引用的组件模块，而不需要给顶层调用加 tree-shaking 注解。
 */

// 引入全局组件类型增强，让 dist/types/index.d.ts 带上 GlobalComponents。
// 这是纯类型模块，构建后如果保留 import，也只是一个空模块。
import './global'

export { VaiButton } from './button'
export { VaiConfigProvider, useConfigProvider } from './config-provider'
export { VaiTree } from './tree'
export { VaiDatePicker } from './datepicker'
export { VaiPageHeader } from './pageheader'
export { VaiAiChat } from './aichat'
export { VaiVirtualList } from './virtuallist'
export { VaiSkeleton } from './skeleton'
export { VaiTypingBubble } from './typingbubble'
export { VaiThinkProcess } from './thinkprocess'
export { VaiAttachments } from './attachments'
export { VaiSuggestion } from './suggestion'
export { VaiFileCard } from './filecard'
export { VaiCodeHighlighter } from './codehighlighter'
export { VaiImage } from './Image'

export { components, default, install } from './install'

export type { WithInstall } from './_utils/withInstall'

export * from './types'
