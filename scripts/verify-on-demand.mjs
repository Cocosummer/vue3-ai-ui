#!/usr/bin/env node
/**
 * 按需加载验证脚本。
 *
 * 思路：把构建产物当成真实的 npm 包安装到一个临时目录里，然后用 Vite
 * 分别打包「根入口具名引入 VaiButton」「组件子路径引入」「全量安装」
 * 三种用法，检查产物中是否混入了其它组件的代码。
 *
 * 这里不使用任何 tree-shaking 注解，验证的就是 preserveModules + sideEffects
 * 这套模块级 tree shaking 是否真的生效。
 *
 * 用法（需先执行 npm run build）：
 *   npm run verify:on-demand
 */
import { existsSync } from 'node:fs'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import process from 'node:process'
import { build } from 'vite'

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = resolve(packageRoot, 'dist')
const tempRoot = resolve(packageRoot, '.verify-on-demand')
const installedPackage = resolve(tempRoot, 'node_modules', 'vue3-ai-ui')

/** 组件代码里稳定出现的标记，用来判断打包结果是否包含该组件 */
const componentMarkers = {
  VaiButton: 'vai-btn',
  VaiConfigProvider: 'vai-config-provider',
  VaiTree: 'vai-tree',
  VaiDatePicker: 'vai-datepicker',
  VaiPageHeader: 'vai-pageheader',
  VaiAiChat: 'vai-aichat',
  VaiVirtualList: 'vai-virtualList',
  VaiSkeleton: 'vai-skeleton',
  VaiTypingBubble: 'vai-typing-bubble',
  VaiThinkProcess: 'vai-think-process',
  VaiAttachments: 'vai-attachments',
  VaiSuggestion: 'vai-suggestion',
  VaiFileCard: 'vai-file-card',
  VaiCodeHighlighter: 'vai-code-highlighter',
  VaiImage: 'smart-image'
}

if (!existsSync(resolve(distDir, 'index.mjs'))) {
  console.error('[verify:on-demand] 缺少 dist 产物，请先执行 npm run build')
  process.exit(1)
}

/**
 * 用 Vite 把一段入口代码打成 ESM，返回产物文本。
 * vue 作为 peer 依赖保持 external，和真实使用方一致。
 */
async function bundle(entryCode, outName) {
  const outDir = resolve(tempRoot, `output-${outName}`)
  await writeFile(resolve(tempRoot, 'entry.js'), entryCode, 'utf8')

  await build({
    configFile: false,
    root: tempRoot,
    publicDir: false,
    logLevel: 'error',
    build: {
      outDir,
      emptyOutDir: true,
      minify: false,
      target: 'es2020',
      lib: {
        entry: resolve(tempRoot, 'entry.js'),
        formats: ['es'],
        fileName: () => `${outName}.mjs`
      },
      rollupOptions: {
        external: ['vue']
      }
    }
  })

  return readFile(resolve(outDir, `${outName}.mjs`), 'utf8')
}

function assertNotIncluded(code, names, caseName) {
  const leaked = names.filter((name) => code.includes(componentMarkers[name]))
  if (leaked.length > 0) {
    throw new Error(`${caseName} 混入了未使用的组件：${leaked.join(', ')}`)
  }
}

function assertIncluded(code, names, caseName) {
  const missing = names.filter((name) => !code.includes(componentMarkers[name]))
  if (missing.length > 0) {
    throw new Error(`${caseName} 缺少应有的组件：${missing.join(', ')}`)
  }
}

try {
  await rm(tempRoot, { recursive: true, force: true })
  await mkdir(installedPackage, { recursive: true })

  // 把 packages/dist 和 package.json 复制成一个真实的本地 npm 包
  await cp(distDir, resolve(installedPackage, 'dist'), { recursive: true })
  await cp(resolve(packageRoot, 'package.json'), resolve(installedPackage, 'package.json'))

  console.log('[verify:on-demand] 1/3 验证根入口具名引入只包含 VaiButton …')
  const buttonOnly = await bundle(
    `import { VaiButton } from 'vue3-ai-ui'\nconsole.log(VaiButton)\n`,
    'button-only'
  )
  assertIncluded(buttonOnly, ['VaiButton'], '根入口具名引入')
  assertNotIncluded(
    buttonOnly,
    Object.keys(componentMarkers).filter((name) => name !== 'VaiButton'),
    '根入口具名引入'
  )

  console.log('[verify:on-demand] 2/3 验证组件子路径入口只包含该组件 …')
  const subpathOnly = await bundle(
    `import VaiButton from 'vue3-ai-ui/button'\nconsole.log(VaiButton)\n`,
    'subpath-button'
  )
  assertIncluded(subpathOnly, ['VaiButton'], '组件子路径引入')
  assertNotIncluded(
    subpathOnly,
    Object.keys(componentMarkers).filter((name) => name !== 'VaiButton'),
    '组件子路径引入'
  )

  console.log('[verify:on-demand] 3/3 验证全量安装仍然包含所有组件 …')
  const full = await bundle(
    `import VaiUI from 'vue3-ai-ui'\nconsole.log(VaiUI)\n`,
    'full'
  )
  assertIncluded(full, Object.keys(componentMarkers), '全量安装')
  if (!full.includes('app.use') && !full.includes('.use(')) {
    throw new Error('全量安装产物中没有找到 app.use 注册逻辑')
  }

  console.log('[verify:on-demand] 通过：按需引入不会带上其它组件，全量安装保持完整')
} finally {
  await rm(tempRoot, { recursive: true, force: true })
}
