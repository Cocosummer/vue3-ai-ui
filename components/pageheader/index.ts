import VaiPageHeaderSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 页头组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiPageHeader = withInstall(VaiPageHeaderSfc, 'VaiPageHeader')

export default VaiPageHeader
