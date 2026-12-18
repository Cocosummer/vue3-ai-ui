import VaiSkeletonSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 骨架屏组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiSkeleton = withInstall(VaiSkeletonSfc, 'VaiSkeleton')

export default VaiSkeleton
