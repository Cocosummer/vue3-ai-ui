import VaiThinkProcessSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * AI 思考过程组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiThinkProcess = withInstall(VaiThinkProcessSfc, 'VaiThinkProcess')

export default VaiThinkProcess
