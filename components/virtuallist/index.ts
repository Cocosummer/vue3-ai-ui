import VaiVirtualListSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 虚拟列表。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiVirtualList = withInstall(VaiVirtualListSfc, 'VaiVirtualList')

export default VaiVirtualList
