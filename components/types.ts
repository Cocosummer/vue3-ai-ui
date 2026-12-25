/**
 * Vue AI UI 组件库公共类型
 *
 * 这里集中放置两类类型：
 * 1. 领域模型类型（数据结构，如树节点、思考步骤、聊天消息）
 * 2. 每个组件的 Props / Emits 契约（供 `defineProps<T>()` / `defineEmits<T>()` 复用，
 *    使用方也可以直接 `import type { ButtonProps } from 'vue3-ai-ui'`）
 */

/* ------------------------------------------------------------------ *
 * 通用枚举
 * ------------------------------------------------------------------ */

/** 组件通用尺寸 */
export type VaiSize = 'large' | 'default' | 'small'

/** 按钮语义色 */
export type VaiButtonType = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

/** 骨架屏头像形状 */
export type VaiAvatarShape = 'circle' | 'square'

/** 打字气泡配色 */
export type VaiTypingBubbleType = 'primary' | 'secondary'

/** 快捷指令布局 */
export type VaiSuggestionLayout = 'grid' | 'list'

/** 思考步骤状态 */
export type VaiThinkStepStatus = 'pending' | 'active' | 'done'

/** 文件卡片形态 */
export type VaiFileCardType = 'default' | 'compact' | 'detailed'

/** 代码高亮主题 */
export type VaiCodeTheme = 'dark' | 'light'

/**
 * 代码高亮语言
 *
 * 已知语言保留字面量提示，同时用 `(string & {})` 保留任意字符串的兼容性。
 */
export type VaiCodeLanguage =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'html'
  | 'css'
  | (string & {})

/* ------------------------------------------------------------------ *
 * 领域模型
 * ------------------------------------------------------------------ */

/** 树节点数据 */
export interface VaiTreeNode {
  /** 节点唯一标识 */
  id: string | number
  /** 节点文本 */
  label: string
  /** 子节点 */
  children?: VaiTreeNode[]
  /** 业务自定义字段 */
  [key: string]: unknown
}

/** 思考过程步骤 */
export interface VaiThinkStep {
  title: string
  description?: string
  /** 默认按待处理渲染 */
  status?: VaiThinkStepStatus
  /** 耗时文案，如 "1.2s" */
  time?: string
}

/** 快捷指令项 */
export interface VaiSuggestionItem {
  title: string
  description?: string
  /** 图标字符，如 "💡" */
  icon?: string
  /** 业务自定义字段，会原样随 select 事件抛出 */
  [key: string]: unknown
}

/** 聊天角色 */
export type VaiChatRole = 'user' | 'assistant'

/** 聊天消息 */
export interface VaiChatMessage {
  role: VaiChatRole
  content: string
  timestamp?: Date | number | string
}

/** 日期选择器绑定值 */
export type VaiDateValue = string | Date

/* ------------------------------------------------------------------ *
 * Button
 * ------------------------------------------------------------------ */

export interface ButtonProps {
  /** 语义色 */
  type?: VaiButtonType
  /** 尺寸 */
  size?: VaiSize
  /** 是否禁用 */
  disabled?: boolean
  /** 是否加载中（加载中时同样禁止点击） */
  loading?: boolean
}

export interface ButtonEmits {
  /** 点击事件，禁用/加载中时不会触发 */
  click: [event: MouseEvent]
}

/* ------------------------------------------------------------------ *
 * ConfigProvider
 * ------------------------------------------------------------------ */

/** ConfigProvider 的作用域：local 只影响插槽子树，global 写入文档根节点 */
export type VaiConfigProviderScope = 'local' | 'global'

/** 一组 CSS 自定义属性，键为 `--vai-color-primary` 这类完整变量名 */
export type VaiCssVars = Record<string, string>

export interface ConfigProviderProps {
  /**
   * 主题相关的 CSS 变量覆盖项，键必须是以 `--` 开头的完整自定义属性名。
   *
   * 支持普通对象或响应式对象；当传入新对象（或深度修改响应式对象）时，
   * 会整体替换 Provider 当前维护的变量集合。
   */
  cssVars?: VaiCssVars
  /**
   * 变量作用域，默认 local。
   * - local：写入 Provider 根包装节点，只影响插槽内的节点；
   * - global：写入 document.documentElement，影响整个文档（仅客户端生效，服务端渲染不会写入根节点）。
   */
  scope?: VaiConfigProviderScope
}

export interface ConfigProviderEmits {
  /** 运行时修改变量后触发，便于使用 `v-model:css-vars` 进行受控绑定 */
  'update:cssVars': [cssVars: VaiCssVars]
  /** 运行时修改变量后触发，载荷是修改后的完整变量集合 */
  'css-vars-change': [cssVars: VaiCssVars]
}

/**
 * ConfigProvider 通过 provide/inject 提供的主题变量上下文。
 *
 * `cssVars` 是只读视图；所有修改都必须通过 setter 进行，以便同步 DOM 和事件。
 */
export interface ConfigProviderContext {
  /** 当前 Provider 声明的变量覆盖项（不包含从父级继承或样式表中的值） */
  readonly cssVars: Readonly<VaiCssVars>
  /** 读取当前 Provider 声明的某个变量，未声明或变量名非法时返回 undefined */
  getCssVar(name: string): string | undefined
  /** 设置单个变量；变量名或值非法时忽略，不抛出异常 */
  setCssVar(name: string, value: string): void
  /** 批量设置变量，已有但未出现在本次参数中的变量保持不变 */
  setCssVars(cssVars: VaiCssVars): void
  /** 删除一个变量覆盖项，使其回退到父级作用域或样式表中的值 */
  removeCssVar(name: string): void
  /** 清空当前 Provider 维护的全部变量覆盖项 */
  resetCssVars(): void
}

/* ------------------------------------------------------------------ *
 * Tree / TreeNode
 * ------------------------------------------------------------------ */

export interface TreeProps {
  /** 树数据 */
  data?: VaiTreeNode[]
  /** 是否显示复选框 */
  showCheckbox?: boolean
}

export interface TreeEmits {
  /** 任意层级节点被点击 */
  'node-click': [node: VaiTreeNode]
}

export interface TreeNodeProps {
  /** 当前节点数据 */
  node: VaiTreeNode
  /** 是否显示复选框 */
  showCheckbox?: boolean
}

export interface TreeNodeEmits {
  /** 节点被点击（由 Tree 汇总后抛出） */
  'node-click': [node: VaiTreeNode]
}

/* ------------------------------------------------------------------ *
 * DatePicker
 * ------------------------------------------------------------------ */

export interface DatePickerProps {
  /** v-model 绑定值，支持 'YYYY-MM-DD' 字符串或 Date */
  modelValue?: VaiDateValue
}

export interface DatePickerEmits {
  'update:modelValue': [value: string]
  /** 选中或清空时触发，值为格式化后的日期字符串 */
  change: [value: string]
}

/* ------------------------------------------------------------------ *
 * PageHeader
 * ------------------------------------------------------------------ */

export interface PageHeaderProps {
  /** 标题，可被 title 插槽覆盖 */
  title?: string
}

export interface PageHeaderEmits {
  /** 点击返回 */
  back: []
}

/* ------------------------------------------------------------------ *
 * Skeleton
 * ------------------------------------------------------------------ */

export interface SkeletonProps {
  /** 是否显示头像占位 */
  avatar?: boolean
  /** 头像形状 */
  avatarShape?: VaiAvatarShape
  /** 是否显示标题占位 */
  title?: boolean
  /** 标题占位宽度 */
  titleWidth?: string
  /** 正文占位行数 */
  rows?: number
  /** 是否处于加载中；为 false 时不渲染骨架屏 */
  loading?: boolean
}

/* ------------------------------------------------------------------ *
 * TypingBubble
 * ------------------------------------------------------------------ */

export interface TypingBubbleProps {
  /** 配色 */
  type?: VaiTypingBubbleType
  /** 气泡文案 */
  text?: string
  /** 是否播放浮动动画 */
  animated?: boolean
}

/* ------------------------------------------------------------------ *
 * ThinkProcess
 * ------------------------------------------------------------------ */

export interface ThinkProcessProps {
  /** 折叠面板标题 */
  title?: string
  /** 思考步骤 */
  steps?: VaiThinkStep[]
  /** 初始是否展开 */
  defaultExpanded?: boolean
}

export interface ThinkProcessEmits {
  /** 展开状态变化 */
  toggle: [expanded: boolean]
}

/* ------------------------------------------------------------------ *
 * Attachments
 * ------------------------------------------------------------------ */

export interface AttachmentsProps {
  /** v-model 绑定值，原生 File 数组 */
  modelValue?: File[]
  /** 是否允许多选 */
  multiple?: boolean
  /** 原生 accept 属性 */
  accept?: string
  /** 单文件大小上限（字节），默认 10MB */
  maxSize?: number
  /** 文件数量上限 */
  maxCount?: number
  /** 按钮文案 */
  buttonText?: string
  /** 按钮右侧提示文案 */
  tip?: string
  /** 是否禁用选择 */
  disabled?: boolean
}

export interface AttachmentsEmits {
  'update:modelValue': [files: File[]]
  /** 文件列表变化 */
  change: [files: File[]]
}

/* ------------------------------------------------------------------ *
 * Suggestion
 * ------------------------------------------------------------------ */

export interface SuggestionProps {
  /** 分组标题 */
  title?: string
  /** 指令列表 */
  suggestions?: VaiSuggestionItem[]
  /** 布局方式 */
  layout?: VaiSuggestionLayout
  /** 是否显示悬浮箭头 */
  showArrow?: boolean
}

export interface SuggestionEmits {
  /** 选中某项，抛出原始列表项（保留业务自定义字段） */
  select: [item: VaiSuggestionItem]
}

/* ------------------------------------------------------------------ *
 * FileCard
 * ------------------------------------------------------------------ */

export interface FileCardProps {
  /** 形态 */
  type?: VaiFileCardType
  /** 文件名（必填） */
  name: string
  /** 文件大小文案，如 "2.5 MB" */
  size?: string
  /** 时间文案 */
  time?: string
  /** 描述文案 */
  description?: string
  /** 图标字符 */
  icon?: string
  /** 标签列表 */
  tags?: string[]
  /** 进度百分比 0-100 */
  progress?: number
  /** 是否显示进度条 */
  showProgress?: boolean
  /** 是否显示下载按钮 */
  showDownload?: boolean
  /** 是否可点击（可点击时才抛出 click） */
  clickable?: boolean
  /** 是否显示关闭按钮 */
  closable?: boolean
}

export interface FileCardEmits {
  click: []
  download: []
  close: []
}

/* ------------------------------------------------------------------ *
 * CodeHighlighter
 * ------------------------------------------------------------------ */

export interface CodeHighlighterProps {
  /** 需要高亮的源码（必填） */
  code: string
  /** 语言，影响关键字高亮规则 */
  language?: VaiCodeLanguage
  /** 是否显示顶部工具条 */
  showHeader?: boolean
  /** 是否显示行号 */
  showLineNumbers?: boolean
  /** 主题：dark 深色（默认）/ light 浅色 */
  theme?: VaiCodeTheme
}

/* ------------------------------------------------------------------ *
 * AiChat
 * ------------------------------------------------------------------ */

export interface AiChatProps {
  /** 会话标题 */
  title?: string
}

export interface AiChatEmits {
  /** 用户点击发送时抛出，可接入真实后端 */
  send: [content: string]
}

/* ------------------------------------------------------------------ *
 * Image
 * ------------------------------------------------------------------ */

/**
 * 响应式图片 Props
 *
 * 同样必须放在这里导出：SFC 内部的私有 `interface Props` 会被生成的
 * d.ts 引用到却无法命名，导致 `withInstall(...)` 的导出报 TS4023。
 */
export interface ImageProps {
  /** 原图地址（不要自带宽度参数，组件会自动追加 `w=`） */
  baseUrl: string
  /** img 的替代文本 */
  alt?: string
  /** 宽高比数值，如 16/10 传 1.6；不传则用 CSS 默认占位 */
  ratio?: number
  /** 可选宽度档位（px），用于按容器宽度挑选最接近的物理像素宽度 */
  widthSteps?: number[]
}

/* ------------------------------------------------------------------ *
 * VirtualList（泛型组件）
 * ------------------------------------------------------------------ */

/**
 * 虚拟列表 Props
 *
 * 必须放在这里（而不是 SFC 内部）导出：
 * 泛型组件的 d.ts 会引用这个类型名，私有名会导致声明文件生成失败（TS4025）。
 */
export interface VirtualListProps<T extends object> {
  /** 完整数据源（组件内部只按可视区域切片渲染） */
  data: T[]
  /** 容器高度（px） */
  height?: number
  /** 单行高度（px），必须与实际行高一致 */
  itemHeight?: number
  /** 可视区域上下各多渲染的缓冲行数 */
  bufferSize?: number
  /** 唯一键字段名，或自定义取键函数 */
  itemKey?: keyof T | ((item: T, index: number) => string | number)
}
