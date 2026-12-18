import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/vue'
import { afterEach } from 'vitest'

/**
 * 测试环境初始化，由 `vitest.config.ts` 的 `setupFiles` 引入。
 *
 * - `@testing-library/jest-dom/vitest` 注册 `toBeInTheDocument()`、
 *   `toBeDisabled()` 等断言，并扩展 Vitest 的 `Assertion` 类型；
 * - 因为关闭了 `globals`，Testing Library 自带的自动 cleanup 不会注册，
 *   这里在每个用例结束后手动卸载组件，防止 DOM 残留导致查询到上一次的节点。
 */
afterEach(() => {
  cleanup()
})
