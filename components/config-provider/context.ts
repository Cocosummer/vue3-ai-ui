import { inject } from 'vue'
import type { InjectionKey } from 'vue'
import type { ConfigProviderContext } from '../types'

/** 主题变量上下文的注入键，仅用于组件库内部及自定义封装组件 */
export const configProviderInjectionKey: InjectionKey<ConfigProviderContext> =
  Symbol('vai-config-provider')

/**
 * 获取当前 ConfigProvider 提供的主题变量上下文。
 *
 * 必须在 `<VaiConfigProvider>` 的插槽子树内调用；Provider 外部调用属于使用错误，
 * 直接抛错比返回空实现更容易定位问题。
 */
export function useConfigProvider(): ConfigProviderContext {
  const context = inject(configProviderInjectionKey)

  if (!context) {
    throw new Error(
      '[VaiConfigProvider] useConfigProvider() 只能在 VaiConfigProvider 的插槽子树内调用。'
    )
  }

  return context
}
