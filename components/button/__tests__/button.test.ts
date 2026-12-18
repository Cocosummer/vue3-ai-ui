import { createApp } from 'vue'
import { fireEvent, render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import VaiButtonDefault, { VaiButton } from '../index'
import type { VaiButtonType, VaiSize } from '../../types'

/** 所有语义色，与 `VaiButtonType` 保持一致 */
const buttonTypes: VaiButtonType[] = [
  'default',
  'primary',
  'success',
  'warning',
  'danger',
  'info'
]

/** 所有尺寸，与 `VaiSize` 保持一致 */
const buttonSizes: VaiSize[] = ['large', 'default', 'small']

describe('VaiButton', () => {
  describe('渲染', () => {
    it('默认渲染成原生 button，并显示默认插槽内容', () => {
      render(VaiButton, { slots: { default: '提交' } })
      screen.debug()
      screen.logTestingPlaygroundURL()
      const button = screen.getByRole('button', { name: '提交' })

      expect(button).toBeInTheDocument()
      expect(button).toHaveClass('vai-btn', 'vai-btn-default')
      expect(button).toBeEnabled()
      expect(button).not.toHaveClass('is-disabled', 'is-loading')
    })

    it.each(buttonTypes)('type=%s 时带上对应的语义色类名', (type) => {
      render(VaiButton, { props: { type } })

      expect(screen.getByRole('button')).toHaveClass(`vai-btn-${type}1`)
    })

    it.each(buttonSizes)('size=%s 时带上对应的尺寸类名', (size) => {
      render(VaiButton, { props: { size } })

      expect(screen.getByRole('button')).toHaveClass(`vai-btn-${size}`)
    })

    it('loading 时渲染加载图标，并叠加 is-loading 类名和原生 disabled', () => {
      render(VaiButton, { props: { loading: true }, slots: { default: '提交' } })

      const button = screen.getByRole('button')

      expect(screen.getByText('⟳')).toBeInTheDocument()
      expect(button).toHaveClass('is-loading')
      expect(button).toBeDisabled()
    })
  })

  describe('点击事件', () => {
    it('点击时抛出一次 click 事件，载荷是原生 MouseEvent', async () => {
      const { emitted } = render(VaiButton, { slots: { default: '提交' } })
      const button = screen.getByRole('button', { name: '提交' })

      await fireEvent.click(button)

      // `emitted(name)` 返回的是「每次触发的参数数组」列表，单参数事件要再解一层
      const events = emitted<[MouseEvent]>('click')
      expect(events).toHaveLength(1)

      const [clickEvent] = events[0]
      expect(clickEvent).toBeInstanceOf(MouseEvent)
      expect(clickEvent.target).toBe(button)
    })

    it('disabled 时设置原生 disabled 属性，并且不抛出 click 事件', async () => {
      const { emitted } = render(VaiButton, { props: { disabled: true } })
      const button = screen.getByRole('button')

      expect(button).toBeDisabled()
      expect(button).toHaveClass('is-disabled')

      await fireEvent.click(button)

      expect(emitted()).not.toHaveProperty('click')
    })

    it('loading 时禁止点击，不抛出 click 事件', async () => {
      const { emitted } = render(VaiButton, { props: { loading: true } })
      const button = screen.getByRole('button')

      expect(button).toBeDisabled()

      await fireEvent.click(button)

      expect(emitted()).not.toHaveProperty('click')
    })
  })

  describe('props 更新', () => {
    it('disabled 变化时同步更新 disabled 属性与 is-disabled 类名', async () => {
      const { rerender } = render(VaiButton)
      const button = screen.getByRole('button')

      expect(button).toBeEnabled()

      await rerender({ disabled: true })

      expect(button).toBeDisabled()
      expect(button).toHaveClass('is-disabled')

      await rerender({ disabled: false })

      expect(button).toBeEnabled()
      expect(button).not.toHaveClass('is-disabled')
    })

    it('loading 变化时同步挂载和卸载加载图标', async () => {
      const { rerender } = render(VaiButton, { slots: { default: '提交' } })

      expect(screen.queryByText('⟳')).not.toBeInTheDocument()

      await rerender({ loading: true })

      expect(screen.getByText('⟳')).toBeInTheDocument()

      await rerender({ loading: false })

      expect(screen.queryByText('⟳')).not.toBeInTheDocument()
    })
  })

  describe('安装', () => {
    it('withInstall 提供 install，可通过 app.use 全局注册为 VaiButton', () => {
      const app = createApp({ render: () => null })

      app.use(VaiButton)

      expect(app.component('VaiButton')).toBe(VaiButton)
    })

    it('默认导出与命名导出指向同一个组件', () => {
      expect(VaiButtonDefault).toBe(VaiButton)
    })
  })
})
