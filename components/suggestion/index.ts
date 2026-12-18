import VaiSuggestionSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 快捷指令建议组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiSuggestion = withInstall(VaiSuggestionSfc, 'VaiSuggestion')

export default VaiSuggestion
