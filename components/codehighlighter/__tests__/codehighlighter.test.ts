import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import VaiCodeHighlighter from '../index'

const code = 'const answer = 42'

describe('VaiCodeHighlighter', () => {
  it('默认使用深色主题', () => {
    const { container } = render(VaiCodeHighlighter, { props: { code } })
    const root = container.querySelector('.vai-code-highlighter') as HTMLElement

    expect(root).toHaveClass('vai-code-highlighter--dark')
  })

  it('theme=light 时应用浅色主题类名', () => {
    const { container } = render(VaiCodeHighlighter, {
      props: { code, theme: 'light' }
    })
    const root = container.querySelector('.vai-code-highlighter') as HTMLElement

    expect(root).toHaveClass('vai-code-highlighter--light')
  })
})
