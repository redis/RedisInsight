import { themesDefault } from '@redis-ui/styles'

import { appThemes, getAppTheme } from './appTheme'

describe('appTheme', () => {
  it.each(['light', 'dark'] as const)(
    'matches the library %s theme when there are no overrides',
    (mode) => {
      expect(getAppTheme(mode)).toEqual(themesDefault[mode])
    },
  )

  it('returns the same object on every call', () => {
    expect(getAppTheme('light')).toBe(appThemes.light)
    expect(getAppTheme('dark')).toBe(appThemes.dark)
  })

  it('does not share state with the library theme', () => {
    expect(appThemes.light).not.toBe(themesDefault.light)
    expect(appThemes.light.semantic).not.toBe(themesDefault.light.semantic)
  })
})
