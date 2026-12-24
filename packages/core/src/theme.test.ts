import { describe, expect, it } from 'vitest'

import { theme, themeBoring, themeBoringDark, themeDark } from './theme.generated'

describe('strong danger theme tokens', () => {
  it.each([
    ['default light', theme.color.interactive.danger],
    ['Boring light', themeBoring.color.interactive.danger],
  ])('%s uses the strong fill, foreground, hover, text, and border', (_, danger) => {
    expect(danger.strong).toEqual({
      surface: '#d32f2f',
      hover: '#b91c1c',
      foreground: '#fafafa',
      text: '#b91c1c',
      border: '#b91c1c',
    })
  })

  it.each([
    ['default dark', themeDark.color.interactive.danger],
    ['Boring dark', themeBoringDark.color.interactive.danger],
  ])('%s resolves the explicit dark overrides', (_, danger) => {
    expect(danger.strong).toMatchObject({
      hover: '#dc2626',
      text: '#fca5a5',
      border: '#f87171',
    })
  })

  it('keeps the legacy flat keys aligned with the strong surface, foreground, and border', () => {
    expect(theme.color.interactive.danger).toMatchObject({ bg: '#d32f2f', text: '#fafafa', border: '#b91c1c' })
    expect(themeBoringDark.color.interactive.danger).toMatchObject({ bg: '#d32f2f', text: '#fafafa', border: '#f87171' })
  })
})
