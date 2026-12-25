import type { VaiCssVars } from '../types'

/**
 * CSS 自定义属性名的保守校验：
 * 只接受 ASCII 字母、数字、下划线和连字符，覆盖组件库的 `--vai-*` 变量及常见业务变量。
 */
const CSS_VAR_NAME_RE = /^--[A-Za-z0-9_-]+$/

/** 行内声明中会截断单个值的字符，以及会改变级联优先级的 !important */
const CSS_VAR_VALUE_FORBIDDEN_RE = /[;{}\r\n]|!\s*important\s*$/i

function warn(message: string): void {
  console.warn(`[VaiConfigProvider] ${message}`)
}

/** 规范化变量名并校验，非法时返回 undefined 并给出开发期提示 */
export function normalizeCssVarName(name: unknown): string | undefined {
  if (typeof name !== 'string') {
    warn('CSS 变量名必须是字符串。')
    return undefined
  }

  const normalized = name.trim()

  if (!CSS_VAR_NAME_RE.test(normalized)) {
    warn(`CSS 变量名 "${name}" 非法，需要是以 "--" 开头且只包含字母、数字、下划线或连字符的名称。`)
    return undefined
  }

  return normalized
}

/** 规范化变量值，空值、非法类型和会破坏行内声明的值会被忽略 */
export function normalizeCssVarValue(value: unknown, name?: string): string | undefined {
  const label = name ? `CSS 变量 "${name}" 的值` : 'CSS 变量值'

  if (typeof value !== 'string') {
    warn(`${label}必须是字符串。`)
    return undefined
  }

  const normalized = value.trim()

  if (!normalized) {
    warn(`${label}不能为空。`)
    return undefined
  }

  if (CSS_VAR_VALUE_FORBIDDEN_RE.test(normalized)) {
    warn(`${label}不能包含分号、花括号、换行或 !important。`)
    return undefined
  }

  return normalized
}

/** 校验一组变量名和值 */
export function normalizeCssVarPair(
  name: unknown,
  value: unknown
): [name: string, value: string] | undefined {
  const normalizedName = normalizeCssVarName(name)

  if (!normalizedName) return undefined

  const normalizedValue = normalizeCssVarValue(value, normalizedName)

  if (!normalizedValue) return undefined

  return [normalizedName, normalizedValue]
}

/** 过滤非法项并返回按变量名排序的新对象，保证 SSR 属性顺序稳定 */
export function normalizeCssVars(input: unknown): VaiCssVars {
  if (input === undefined || input === null) return {}

  if (typeof input !== 'object' || Array.isArray(input)) {
    warn('cssVars 必须是“变量名 -> 变量值”的普通对象。')
    return {}
  }

  const source = input as Record<string, unknown>
  const normalized: VaiCssVars = {}

  for (const name of Object.keys(source).sort()) {
    const pair = normalizeCssVarPair(name, source[name])

    if (pair) {
      const [normalizedName, normalizedValue] = pair
      normalized[normalizedName] = normalizedValue
    }
  }

  return normalized
}

/** 返回排序后的变量快照，用于 DOM 写入、事件和 SSR 输出 */
export function sortCssVars(source: Readonly<VaiCssVars>): VaiCssVars {
  const sorted: VaiCssVars = {}

  for (const name of Object.keys(source).sort()) {
    sorted[name] = source[name]
  }

  return sorted
}
