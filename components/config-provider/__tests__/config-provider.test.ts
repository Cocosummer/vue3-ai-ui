import { createApp, createSSRApp, defineComponent, h, nextTick, reactive } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { fireEvent, render, screen } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import VaiConfigProviderDefault, {
  VaiConfigProvider,
  useConfigProvider
} from '../index'
import type { VaiCssVars } from '../../types'

const PRIMARY = '--vai-color-primary'
const SUCCESS = '--vai-color-success'
const DANGER = '--vai-color-danger'
const GLOBAL_PRIMARY = '--vai-test-global-primary'

/** 通过注入拿到上下文，并把各个方法做成按钮，方便测试运行时修改 */
const Consumer = defineComponent({
  name: 'ConfigProviderConsumer',
  setup() {
    const context = useConfigProvider()

    return () =>
      h('div', { class: 'consumer' }, [
        h('output', { 'data-testid': 'primary' }, context.cssVars[PRIMARY] ?? ''),
        h(
          'output',
          { 'data-testid': 'get-primary' },
          context.getCssVar(PRIMARY) ?? ''
        ),
        h(
          'button',
          {
            onClick: () => context.setCssVar(PRIMARY, '#7c3aed')
          },
          'set-single'
        ),
        h(
          'button',
          {
            onClick: () =>
              context.setCssVars({
                [SUCCESS]: '#16a34a',
                [DANGER]: '#dc2626'
              })
          },
          'set-batch'
        ),
        h(
          'button',
          {
            onClick: () => context.removeCssVar(PRIMARY)
          },
          'remove-single'
        ),
        h(
          'button',
          {
            onClick: () => context.resetCssVars()
          },
          'reset-all'
        ),
        h(
          'button',
          {
            onClick: () => context.setCssVar('--invalid name', '#fff')
          },
          'set-invalid'
        )
      ])
  }
})

afterEach(() => {
  document.documentElement.style.removeProperty(GLOBAL_PRIMARY)
  document.documentElement.style.removeProperty(PRIMARY)
})

describe('VaiConfigProvider', () => {
  describe('基础渲染', () => {
    it('渲染默认插槽，并把 cssVars 写到 local 包装节点上', () => {
      const { container } = render(VaiConfigProvider, {
        props: {
          cssVars: {
            [PRIMARY]: '#409eff',
            [SUCCESS]: '#16a34a'
          }
        },
        slots: {
          default: () => h(Consumer)
        }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      expect(root).toBeInTheDocument()
      expect(root).toContainElement(screen.getByText('set-single'))
      expect(root.style.getPropertyValue(PRIMARY)).toBe('#409eff')
      expect(root.style.getPropertyValue(SUCCESS)).toBe('#16a34a')
      expect(screen.getByTestId('primary')).toHaveTextContent('#409eff')
    })

    it('合并透传的 class、style 和普通属性', () => {
      const { container } = render(VaiConfigProvider, {
        attrs: {
          class: 'custom-theme',
          'data-testid': 'theme-provider',
          style: 'padding: 8px'
        },
        props: {
          cssVars: { [PRIMARY]: '#409eff' }
        }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      expect(root).toHaveClass('vai-config-provider', 'custom-theme')
      expect(root).toHaveAttribute('data-testid', 'theme-provider')
      expect(root.style.padding).toBe('8px')
      expect(root.style.getPropertyValue(PRIMARY)).toBe('#409eff')
    })

    it('没有提供 cssVars 时也能正常渲染插槽', () => {
      render(VaiConfigProvider, {
        slots: { default: () => h('span', '内容') }
      })

      expect(screen.getByText('内容')).toBeInTheDocument()
    })
  })

  describe('外部 cssVars 变化', () => {
    it('prop 更新时整体替换变量集合', async () => {
      const { container, rerender } = render(VaiConfigProvider, {
        props: {
          cssVars: {
            [PRIMARY]: '#409eff',
            [SUCCESS]: '#16a34a'
          }
        },
        slots: { default: () => h('span', '内容') }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      await rerender({
        cssVars: {
          [DANGER]: '#dc2626'
        }
      })

      expect(root.style.getPropertyValue(PRIMARY)).toBe('')
      expect(root.style.getPropertyValue(SUCCESS)).toBe('')
      expect(root.style.getPropertyValue(DANGER)).toBe('#dc2626')
    })

    it('传入响应式对象并在外部直接修改时同步更新', async () => {
      const cssVars = reactive<VaiCssVars>({
        [PRIMARY]: '#409eff'
      })

      const Host = defineComponent({
        setup() {
          return () =>
            h(
              VaiConfigProvider,
              { cssVars },
              { default: () => h('span', '内容') }
            )
        }
      })

      const { container } = render(Host)
      const root = container.querySelector('.vai-config-provider') as HTMLElement

      expect(root.style.getPropertyValue(PRIMARY)).toBe('#409eff')

      cssVars[PRIMARY] = '#7c3aed'
      await nextTick()

      expect(root.style.getPropertyValue(PRIMARY)).toBe('#7c3aed')
    })

    it('prop 更新优先于之前的运行时修改', async () => {
      const { container, rerender } = render(VaiConfigProvider, {
        props: {
          cssVars: { [PRIMARY]: '#409eff' }
        },
        slots: { default: () => h(Consumer) }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      await fireEvent.click(screen.getByRole('button', { name: 'set-single' }))
      expect(root.style.getPropertyValue(PRIMARY)).toBe('#7c3aed')

      await rerender({
        cssVars: { [PRIMARY]: '#f97316' }
      })

      expect(root.style.getPropertyValue(PRIMARY)).toBe('#f97316')
      expect(screen.getByTestId('primary')).toHaveTextContent('#f97316')
    })
  })

  describe('运行时修改', () => {
    it('通过注入上下文设置单个变量并同步更新 DOM 和上下文', async () => {
      const cssVars = { [PRIMARY]: '#409eff', [SUCCESS]: '#16a34a' }
      const { container } = render(VaiConfigProvider, {
        props: { cssVars },
        slots: { default: () => h(Consumer) }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      await fireEvent.click(screen.getByRole('button', { name: 'set-single' }))
      await nextTick()

      expect(root.style.getPropertyValue(PRIMARY)).toBe('#7c3aed')
      expect(root.style.getPropertyValue(SUCCESS)).toBe('#16a34a')
      expect(screen.getByTestId('primary')).toHaveTextContent('#7c3aed')
      expect(screen.getByTestId('get-primary')).toHaveTextContent('#7c3aed')
      expect(cssVars[PRIMARY]).toBe('#409eff')
    })

    it('批量设置只追加本次传入的变量，不清空其它变量', async () => {
      const { container } = render(VaiConfigProvider, {
        props: {
          cssVars: {
            [PRIMARY]: '#409eff'
          }
        },
        slots: { default: () => h(Consumer) }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      await fireEvent.click(screen.getByRole('button', { name: 'set-batch' }))
      await nextTick()

      expect(root.style.getPropertyValue(PRIMARY)).toBe('#409eff')
      expect(root.style.getPropertyValue(SUCCESS)).toBe('#16a34a')
      expect(root.style.getPropertyValue(DANGER)).toBe('#dc2626')
    })

    it('删除单个变量后回退到样式表或父级的值', async () => {
      const { container } = render(VaiConfigProvider, {
        props: {
          cssVars: {
            [PRIMARY]: '#409eff',
            [SUCCESS]: '#16a34a'
          }
        },
        slots: { default: () => h(Consumer) }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      await fireEvent.click(screen.getByRole('button', { name: 'remove-single' }))
      await nextTick()

      expect(root.style.getPropertyValue(PRIMARY)).toBe('')
      expect(root.style.getPropertyValue(SUCCESS)).toBe('#16a34a')
      expect(screen.getByTestId('primary')).toHaveTextContent('')
    })

    it('resetCssVars 清空当前 Provider 的全部变量', async () => {
      const { container } = render(VaiConfigProvider, {
        props: {
          cssVars: {
            [PRIMARY]: '#409eff',
            [SUCCESS]: '#16a34a'
          }
        },
        slots: { default: () => h(Consumer) }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      await fireEvent.click(screen.getByRole('button', { name: 'reset-all' }))
      await nextTick()

      expect(root.style.getPropertyValue(PRIMARY)).toBe('')
      expect(root.style.getPropertyValue(SUCCESS)).toBe('')
    })

    it('运行时修改会触发 update:cssVars 和 css-vars-change 事件', async () => {
      const { emitted } = render(VaiConfigProvider, {
        props: {
          cssVars: {
            [PRIMARY]: '#409eff',
            [SUCCESS]: '#16a34a'
          }
        },
        slots: { default: () => h(Consumer) }
      })

      await fireEvent.click(screen.getByRole('button', { name: 'set-single' }))

      const updates = emitted<[VaiCssVars]>('update:cssVars')
      const changes = emitted<[VaiCssVars]>('css-vars-change')

      expect(updates).toHaveLength(1)
      expect(changes).toHaveLength(1)
      expect(updates[0][0]).toEqual({
        [PRIMARY]: '#7c3aed',
        [SUCCESS]: '#16a34a'
      })
      expect(changes[0][0]).toEqual(updates[0][0])
    })

    it('通过 v-model:cssVars 回写后仍保持运行时修改结果', async () => {
      const current = { value: { [PRIMARY]: '#409eff' } } as { value: VaiCssVars }

      const Host = defineComponent({
        setup() {
          return () =>
            h(
              VaiConfigProvider,
              {
                cssVars: current.value,
                'onUpdate:cssVars': (next: VaiCssVars) => {
                  current.value = next
                }
              },
              { default: () => h(Consumer) }
            )
        }
      })

      const { container } = render(Host)
      const root = container.querySelector('.vai-config-provider') as HTMLElement

      await fireEvent.click(screen.getByRole('button', { name: 'set-single' }))
      await nextTick()

      expect(current.value[PRIMARY]).toBe('#7c3aed')
      expect(root.style.getPropertyValue(PRIMARY)).toBe('#7c3aed')
      expect(screen.getByTestId('primary')).toHaveTextContent('#7c3aed')
    })

    it('变量名或值非法时忽略并给出开发环境提示', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

      const { container } = render(VaiConfigProvider, {
        props: {
          cssVars: {
            [PRIMARY]: '#409eff',
            'not-a-var': '#fff',
            [SUCCESS]: 'red; color: blue'
          }
        },
        slots: { default: () => h(Consumer) }
      })

      const root = container.querySelector('.vai-config-provider') as HTMLElement

      expect(root.style.getPropertyValue(PRIMARY)).toBe('#409eff')
      expect(root.style.getPropertyValue(SUCCESS)).toBe('')
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('[VaiConfigProvider]')
      )

      await fireEvent.click(screen.getByRole('button', { name: 'set-invalid' }))
      await nextTick()

      expect(root.style.getPropertyValue('--invalid name')).toBe('')

      warn.mockRestore()
    })
  })

  describe('作用域', () => {
    it('嵌套 Provider 各自维护自己的包装节点和变量', () => {
      const { container } = render(VaiConfigProvider, {
        props: {
          cssVars: { [PRIMARY]: '#409eff' }
        },
        slots: {
          default: () =>
            h(VaiConfigProvider, { cssVars: { [PRIMARY]: '#7c3aed' } }, {
              default: () => h('span', '嵌套内容')
            })
        }
      })

      const providers = container.querySelectorAll('.vai-config-provider')

      expect(providers).toHaveLength(2)
      expect((providers[0] as HTMLElement).style.getPropertyValue(PRIMARY)).toBe('#409eff')
      expect((providers[1] as HTMLElement).style.getPropertyValue(PRIMARY)).toBe('#7c3aed')
      expect(screen.getByText('嵌套内容')).toBeInTheDocument()
    })

    it('scope=global 时不渲染包装节点，变量写入文档根节点并支持运行时修改', async () => {
      document.documentElement.style.setProperty(PRIMARY, '#111111')

      const { container, unmount } = render(VaiConfigProvider, {
        props: {
          scope: 'global',
          cssVars: { [GLOBAL_PRIMARY]: '#409eff' }
        },
        slots: { default: () => h(Consumer) }
      })

      expect(container.querySelector('.vai-config-provider')).toBeNull()
      expect(document.documentElement.style.getPropertyValue(GLOBAL_PRIMARY)).toBe('#409eff')

      await fireEvent.click(screen.getByRole('button', { name: 'set-single' }))
      await nextTick()

      expect(document.documentElement.style.getPropertyValue(GLOBAL_PRIMARY)).toBe('#409eff')
      expect(document.documentElement.style.getPropertyValue(PRIMARY)).toBe('#7c3aed')

      unmount()

      expect(document.documentElement.style.getPropertyValue(PRIMARY)).toBe('#111111')
      expect(document.documentElement.style.getPropertyValue(GLOBAL_PRIMARY)).toBe('')
    })

    it('scope=global 卸载时恢复根节点上被覆盖的原始内联值', () => {
      document.documentElement.style.setProperty(GLOBAL_PRIMARY, '#111111')

      const { unmount } = render(VaiConfigProvider, {
        props: {
          scope: 'global',
          cssVars: { [GLOBAL_PRIMARY]: '#409eff' }
        }
      })

      expect(document.documentElement.style.getPropertyValue(GLOBAL_PRIMARY)).toBe('#409eff')

      unmount()

      expect(document.documentElement.style.getPropertyValue(GLOBAL_PRIMARY)).toBe('#111111')
    })

    it('scope=global 时删除变量会恢复根节点原值，再次设置仍可生效', async () => {
      document.documentElement.style.setProperty(PRIMARY, '#111111')

      const { unmount } = render(VaiConfigProvider, {
        props: {
          scope: 'global',
          cssVars: { [PRIMARY]: '#409eff' }
        },
        slots: { default: () => h(Consumer) }
      })

      expect(document.documentElement.style.getPropertyValue(PRIMARY)).toBe('#409eff')

      await fireEvent.click(screen.getByRole('button', { name: 'remove-single' }))
      await nextTick()

      expect(document.documentElement.style.getPropertyValue(PRIMARY)).toBe('#111111')

      await fireEvent.click(screen.getByRole('button', { name: 'set-single' }))
      await nextTick()

      expect(document.documentElement.style.getPropertyValue(PRIMARY)).toBe('#7c3aed')

      unmount()

      expect(document.documentElement.style.getPropertyValue(PRIMARY)).toBe('#111111')
    })
  })

  describe('SSR 与边界情况', () => {
    it('服务端渲染输出确定性的变量样式，不访问 DOM', async () => {
      const app = createSSRApp({
        render: () =>
          h(
            VaiConfigProvider,
            {
              cssVars: {
                [SUCCESS]: '#16a34a',
                [PRIMARY]: '#409eff'
              }
            },
            { default: () => h('span', 'SSR 内容') }
          )
      })

      const html = await renderToString(app)

      expect(html).toContain('vai-config-provider')
      expect(html).toContain('SSR 内容')
      expect(html).toMatch(/--vai-color-primary:\s*#409eff/)
      expect(html).toMatch(/--vai-color-success:\s*#16a34a/)
      expect(html.indexOf('--vai-color-primary')).toBeLessThan(
        html.indexOf('--vai-color-success')
      )
    })

    it('在 Provider 外部调用 useConfigProvider 会给出明确错误', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const Outside = defineComponent({
        setup() {
          useConfigProvider()
          return () => h('div')
        }
      })

      expect(() => render(Outside)).toThrow(
        'useConfigProvider() 只能在 VaiConfigProvider 的插槽子树内调用'
      )
      warn.mockRestore()
    })

    it('withInstall 注册全局组件，默认导出与命名导出一致', () => {
      const app = createApp({ render: () => null })

      app.use(VaiConfigProvider)

      expect(app.component('VaiConfigProvider')).toBe(VaiConfigProvider)
      expect(VaiConfigProviderDefault).toBe(VaiConfigProvider)
    })
  })
})
