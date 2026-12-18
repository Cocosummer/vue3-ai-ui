import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

/**
 * 单元测试配置。
 *
 * 单独放一个 `vitest.config.ts` 而不是塞进 `vite.config.ts`：
 * - Vitest 一旦发现 `vitest.config.ts` 就只读它，不会加载构建配置里的
 *   `inlineThemeCss` 插件，测试过程与产物构建互不干扰；
 * - 构建配置保持只关心 library build，职责单一。
 */
export default defineConfig({
  plugins: [vue()],
  test: {
    // 组件测试需要真实 DOM，jsdom 足够覆盖 Button 这类纯渲染/事件场景
    environment: 'jsdom',
    // 显式从 vitest 导入 describe / it / expect，不注入全局变量，
    // 这样测试文件的类型不依赖 tsconfig 的 types 配置
    globals: false,
    setupFiles: ['./tests/setup.ts'],
    include: [
      'components/**/__tests__/**/*.{test,spec}.{ts,tsx}',
      'tests/**/*.{test,spec}.{ts,tsx}'
    ],
    // 组件里的 scoped CSS 不影响行为断言，跳过样式处理以加快执行
    css: false,
    // 每个用例结束后恢复被 spy 的原实现，避免用例之间互相污染
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      enabled: true,
      include: ['components/**/*.{ts,vue}'],
      reporter: ['text', 'json', 'html'],
    }
  }
})
