import VaiButtonSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 按钮组件。
 *
 * 组件自己的入口模块：根入口只做 `export { VaiButton } from './button'`，
 * 使用方 `import { VaiButton } from 'vue3-ai-ui'` 时，打包器只会把本模块
 * 及其依赖纳入依赖图，不会连带其它组件。
 */
export const VaiButton = withInstall(VaiButtonSfc, 'VaiButton')

export default VaiButton
