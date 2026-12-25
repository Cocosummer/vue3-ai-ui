import VaiConfigProviderSfc from './index.vue'
import { withInstall } from '../_utils/withInstall'

/**
 * 主题配置组件：通过作用域内的 CSS 变量覆盖主题颜色，并支持运行时修改。
 */
export const VaiConfigProvider = withInstall(VaiConfigProviderSfc, 'VaiConfigProvider')

export { useConfigProvider } from './context'
export type {
  ConfigProviderContext,
  ConfigProviderEmits,
  ConfigProviderProps,
  VaiConfigProviderScope,
  VaiCssVars
} from '../types'

export default VaiConfigProvider
