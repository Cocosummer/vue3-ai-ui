import VaiAttachmentsSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 文件附件输入组件。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiAttachments = withInstall(VaiAttachmentsSfc, 'VaiAttachments')

export default VaiAttachments
