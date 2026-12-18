import type { App, Component } from 'vue'

/**
 * 挂载 `install` 之后的组件类型。
 *
 * 保留原组件的 Props / Emits / Slots 推断能力（`T` 原样透传），
 * 因此 `withInstall(VaiButton, 'VaiButton')` 的返回值仍然是完整的 `VaiButton`。
 */
export type WithInstall<T> = T & {
  install(app: App): void
}

/**
 * 给组件加上 `install` 方法，使其既能被 `app.use()` 单独安装，
 * 也能被组件库统一 `install` 循环注册。
 *
 * @param component SFC 组件
 * @param name 全局注册名，如 `'VaiButton'`
 */
export function withInstall<T extends Component>(component: T, name: string): WithInstall<T> {
  const installable = component as WithInstall<T>

  installable.install = (app: App): void => {
    app.component(name, component)
  }

  return installable
}
