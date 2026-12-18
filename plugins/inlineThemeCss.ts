import type { Plugin } from 'vite' // 仅类型导入：只提供类型提示，编译后完全擦除，不产生运行时依赖
import { readFileSync, readdirSync, writeFileSync } from 'node:fs' // 读主题 css、列出 dist 下的 css、写回合并结果
import { resolve } from 'node:path' // 拼接绝对路径，避免产物路径受命令执行目录（cwd）影响

/** 组件源码目录：preserveModules 以它为根，产物里就会是 button/index.mjs 这样的结构 */

/**
 * 把主题变量（theme/index.css）并进 Vite 抽出的组件样式里，
 * 最终只产出一个 dist/style.css，使用方 import 一次即可。
 *
 * 放在 closeBundle：此时 Vite 已经写完 style.css。
 * 注意多产物构建时这个钩子可能执行多次，而后续产物未必重写 css 文件，
 * 所以这里用「已拼接就跳过」保证幂等。
 */
export function inlineThemeCss (packageRoot: string): Plugin {
    return {
        name: 'vai:inline-theme-css', // 插件唯一标识。构建日志、报错堆栈里显示这个名字，也用于插件排序去重
        apply: 'build',   // 'build' 表示只在 vite build 时生效；vite dev 启动开发服务器时不执行，避免改动 dist
        closeBundle () {

            // 「打包并写完所有产物」之后触发的钩子，此时 style.css 已落盘，可以安全读改
            const distDir = resolve(packageRoot, 'dist') // 产物目录（对应下方 build.outDir）
            // 动态查找 dist 里唯一的 css 文件，不写死文件名；返回 undefined 说明本次没产出样式，直接退出
            const cssName = readdirSync(distDir).find((file: any) => file.endsWith('.css'))
            if (!cssName) return

            const cssPath = resolve(distDir, cssName)
            const theme = readFileSync(resolve(packageRoot, './theme/index.css'), 'utf8') // 主题变量源文件（--vai-* CSS 变量）
            const css = readFileSync(cssPath, 'utf8') // Vite 抽出的组件样式

            // 幂等：拼接后的文件一定以主题块开头，若已拼接则直接跳过（防止多产物构建时重复叠加）
            if (css.startsWith(theme)) return

            // 主题块在前、组件样式在后：保证使用方即使覆盖变量也能被后续样式正常引用
            console.log('---cssPath------')
            console.log(cssPath)
            writeFileSync(cssPath, `${theme}\n${css}`)
        }
    }
}