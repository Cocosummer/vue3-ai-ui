import VaiCodeHighlighterSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 代码高亮组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiCodeHighlighter = withInstall(VaiCodeHighlighterSfc, 'VaiCodeHighlighter')

export default VaiCodeHighlighter
