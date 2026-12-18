import VaiImageSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 响应式图片组件。
 *
 * 组件自己的入口模块：根入口只做 `export { VaiImage } from './Image'`，
 * 使用方 `import { VaiImage } from 'vue3-ai-ui'` 时，打包器只会把本模块
 * 及其依赖纳入依赖图，不会连带其它组件。
 */
export const VaiImage = withInstall(VaiImageSfc, 'VaiImage')

export default VaiImage
