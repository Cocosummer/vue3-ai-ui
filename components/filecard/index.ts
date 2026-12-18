import VaiFileCardSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 文件卡片组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiFileCard = withInstall(VaiFileCardSfc, 'VaiFileCard')

export default VaiFileCard
