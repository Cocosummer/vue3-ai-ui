import VaiDatePickerSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 日期选择器。
 *
 * 独立的组件入口模块，按需引入时不会连带其它组件。
 */
export const VaiDatePicker = withInstall(VaiDatePickerSfc, 'VaiDatePicker')

export default VaiDatePicker
