import VaiTreeSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 树形控件。
 *
 * 独立的组件入口模块，按需引入时只会加载本组件（以及内部使用的 TreeNode）。
 */
export const VaiTree = withInstall(VaiTreeSfc, 'VaiTree')

export default VaiTree
