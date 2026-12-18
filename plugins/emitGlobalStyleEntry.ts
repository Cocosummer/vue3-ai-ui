// 自定义插件示意：聚合所有 CSS
import type { Plugin } from 'vite' // 仅类型导入：只提供类型提示，编译后完全擦除，不产生运行时依赖
import type {
    NormalizedOutputOptions, // generateBundle 的第 1 个参数：Rollup 归一化（补全默认值）后的输出配置
    OutputAsset, // 产物里的「资源文件」（css / 图片等）：带 fileName 与 source，没有 code 字段
    OutputBundle, // generateBundle 的第 2 个参数：Record<文件名, OutputAsset | OutputChunk>
    OutputChunk, // 产物里的「代码块」（js）：这里只用于下面的类型收窄
} from 'rollup' // 这些类型由 Rollup（Vite 的底层打包器）定义，vite 未再导出，因此直接从 rollup 取

/**
 * 判断某个产物节点是否为「CSS 资源文件」。
 *
 * 返回值写成类型谓词 `file is OutputAsset`，作用是把「运行时判断」告诉 TS：
 * 只要这个函数返回 true，入参就会被收窄成 OutputAsset。
 * 于是 filter(isCssAsset) 之后的元素类型自动是 OutputAsset[]，
 * 后续访问 fileName / source 都有提示，也不再需要 `as OutputAsset` 这种强制断言。
 */
function isCssAsset (file: OutputAsset | OutputChunk): file is OutputAsset {
    // 先看产物种类是资源而非代码块，再看扩展名是不是 .css
    return file.type === 'asset' && file.fileName.endsWith('.css')
}

/**
 * 把资源内容统一成字符串。
 *
 * OutputAsset['source'] 的类型是 `string | Uint8Array`：
 * Vite 抽出的 css 通常是 string，但二进制资源会是 Uint8Array，
 * 直接 join 会得到「1,2,3」这种字节序列，所以这里显式解码成 UTF-8 文本。
 */
function toCssText (source: OutputAsset['source']): string {
    return typeof source === 'string' ? source : Buffer.from(source).toString('utf8')
}

export function emitGlobalStyleEntryPlugin (): Plugin {
    return {
        name: 'emit-global-style-entry', //插件唯一标识。构建日志、报错堆栈里显示这个名字，也用于插件排序去重
        apply: 'build', //'build' 表示只在 vite build 时生效；vite dev 不执行，避免多写一个无意义的产物
        /**
         * generateBundle：Rollup 在「产物已生成、尚未写盘」时触发的钩子，
         * 可以把现有产物聚合后再追加新产物。
         *
         * _options：归一化后的输出配置，这里用不到 —— 前缀下划线是约定，表示「故意不使用的参数」，
         * 关闭 noUnusedParameters 之外也不会被误读成遗漏。
         * bundle：产物集合，key 为文件名，value 为 OutputAsset（css / 图片等）或 OutputChunk（js 代码块）。
         */
        generateBundle (_options: NormalizedOutputOptions, bundle: OutputBundle): void {
            const allCss = Object.values(bundle)
                .filter(isCssAsset) // 类型收窄：此处的 file 已确定是 OutputAsset
                .map((file) => toCssText(file.source)) // source：string | Uint8Array → string
                .join('\n')
            // emitFile：在插件内追加产物。type 为 'asset' 时必须给 fileName（最终落盘路径）
            this.emitFile({
                type: 'asset',
                fileName: 'style.css',
                source: allCss,
            })
        },
    }
}
