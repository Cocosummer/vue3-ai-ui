import VaiAiChatSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * AI 对话组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiAiChat = withInstall(VaiAiChatSfc, 'VaiAiChat')

export default VaiAiChat
