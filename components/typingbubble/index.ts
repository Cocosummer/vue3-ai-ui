import VaiTypingBubbleSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 打字气泡组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiTypingBubble = withInstall(VaiTypingBubbleSfc, 'VaiTypingBubble')

export default VaiTypingBubble
