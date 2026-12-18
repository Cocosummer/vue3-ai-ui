/**
 * Vite 构建配置（组件库产物构建）
 * 调用入口：npm run build:js → vite build
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs' // 读主题 css、列出 dist 下的 css、写回合并结果
import { resolve } from 'node:path' // 拼接绝对路径，避免产物路径受命令执行目录（cwd）影响
import { defineConfig } from 'vite' // 配置辅助函数：只为下面这坨对象提供 TS 类型提示与校验，运行时不改写配置
import type { Plugin } from 'vite' // 仅类型导入，编译后会被完全擦除，不产生运行时依赖
import vue from '@vitejs/plugin-vue' // 官方插件：让 Vite 能编译 .vue 单文件组件（template / script / style）
import { fileURLToPath } from 'node:url' // 把 ESM 的 import.meta.url 转换成文件系统路径
import { emitGlobalStyleEntryPlugin } from './plugins/emitGlobalStyleEntry'
import { inlineThemeCss } from './plugins/inlineThemeCss'

/** packages 目录（本配置文件所在目录） */
const packageRoot = fileURLToPath(new URL('.', import.meta.url))
console.log('========packageRoot============')
console.log(packageRoot)
/** 组件源码目录：preserveModules 以它为根，产物里就会是 button/index.mjs 这样的结构 */
const componentsRoot = resolve(packageRoot, 'components')
console.log('=========componentsRoot===========')
console.log(componentsRoot)

// defineConfig：把配置对象包一层，从而获得 Vite 配置的类型提示；默认导出即 Vite 读取的配置
export default defineConfig({
  // plugins：插件数组，按顺序执行。vue() 负责编译 SFC；inlineThemeCss() 负责构建收尾时合并主题样式
  plugins: [vue(), inlineThemeCss(packageRoot), emitGlobalStyleEntryPlugin()],
  build: {
    // target：产物 JS 的语法目标。es2020 支持可选链、空值合并等语法，
    // 覆盖主流现代浏览器与 Node 14+，同时避免降级到更老语法导致产物变大
    target: 'es2020',
    // outDir：产物输出目录。必须与 package.json 的 files / exports 中写的 dist 保持一致，
    // 否则发布出去的路径会指向不存在的文件
    outDir: 'dist',
    // lib：库模式（library mode）。开启后 Vite 不再以 index.html 为入口，
    // 而是按「库」的方式产出纯 JS + CSS + sourcemap，供第三方项目安装使用
    lib: {
      // entry：库的总入口文件。最终的 dist/index.mjs / dist/index.cjs 就是从这里编译出来的
      entry: resolve(componentsRoot, 'index.ts'),
      name: 'ai-ui',
      format: ['es', 'cjs']
    },
    // cssCodeSplit：false 表示不按模块拆分样式，把所有组件的 CSS 合并进一个 dist/style.css。
    // 好处是使用方只需 import 'vue3-ai-ui/style.css' 一次，无需按组件分别引入
    cssCodeSplit: true,
    // rollupOptions：透传给底层 Rollup 的配置，控制依赖处理与产物结构
    rollupOptions: {
      // external：外部依赖白名单。vue 由使用方宿主提供（见 package.json 的 peerDependencies），
      // 绝不打进产物：既避免重复打包、又防止出现两份 Vue 实例导致响应式失效
      external: ['vue'],
      /**
       * 关键：保留源码模块结构，而不是把 14 个组件打进同一个 index.mjs。
       *
       * 这样 `import { VaiButton } from 'vue3-ai-ui'` 在打包器里只会解析到
       * dist/button/index.mjs；根入口对其余组件的转发会被 tree shaking 丢弃。
       * 整个过程不依赖额外的 tree-shaking 注解。
       *
       * 同时输出 ESM / CJS 两套按模块拆分的产物：
       * - dist 下的 .mjs 文件 → import
       * - dist 下的 .cjs 文件 → require
       */
      // output：产物输出配置。用数组声明「一次构建、两套格式」，
      // 两套产物写进同一个 dist 目录，靠 .mjs / .cjs 后缀区分，与 package.json exports 一一对应
      output: [
        {
          // format：'es' 产出 ES Module，对应 package.json 里的 import 条件与 module 字段
          format: 'es',
          // preserveModules：true 保留每个源码模块为独立文件，不做模块合并，
          // 这是「按需引入 / 子路径 exports / tree-shaking」能生效的核心开关
          preserveModules: true,
          // preserveModulesRoot：以 components 为根来推导产物相对路径，
          // 于是 components/button/index.ts → dist/button/index.mjs（而不是 dist/components/button/...）
          preserveModulesRoot: componentsRoot,
          // entryFileNames：入口 chunk 的命名规则，[name] 为模块相对路径
          entryFileNames: '[name].mjs',
          // chunkFileNames：被共享/拆分出的 chunk 命名规则，保持 .mjs 以免被当成 CJS 解析
          chunkFileNames: '[name].mjs'
        },
        {
          // format：'cjs' 产出 CommonJS，对应 package.json 里的 require 条件与 main 字段
          format: 'cjs',
          // 同上：保留模块结构，让 CJS 侧也能按组件路径按需 require
          preserveModules: true,
          // 同上：以 components 为根，产物结构为 dist/button/index.cjs
          preserveModulesRoot: componentsRoot,
          // 入口 chunk 命名规则，后缀改为 .cjs 以明确标识 CommonJS
          entryFileNames: '[name].cjs',
          // 拆分 chunk 的命名规则，与入口保持 .cjs 一致
          chunkFileNames: '[name].cjs',
          // exports：'named' 仅对 CJS 生效，表示用 exports.xxx = ... 的具名形式导出；
          // 这样使用方 require('vue3-ai-ui') 后可以解构，也便于与 ESM 产物保持一致的导出形状
          exports: 'named'
        }
      ]
    }
  }
})
