import { appThemes } from './appTheme'
import type { ThemeMode } from './appTheme'
import {
  COLOR_VAR_PREFIX,
  PALETTE_KEYS,
  getAppPalette,
  getColorVarName,
  getColorVars,
} from './colorPalette'

const MODES: ThemeMode[] = ['light', 'dark']
const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

describe('colorPalette', () => {
  describe.each(MODES)('%s mode', (mode) => {
    const theme = appThemes[mode]

    it('should resolve every palette key to a hex color', () => {
      const palette = getAppPalette(theme, mode)

      PALETTE_KEYS.forEach((key) => {
        expect(palette[key]).toMatch(HEX_COLOR)
      })
    })

    it('should expose one css variable per palette key under the app prefix', () => {
      const vars = getColorVars(theme, mode)

      expect(Object.keys(vars)).toEqual(
        PALETTE_KEYS.map((key) => `${COLOR_VAR_PREFIX}${key}`),
      )
      expect(Object.keys(vars).join(' ')).not.toMatch(/eui/i)
    })

    it('should read theme-backed colors from the theme', () => {
      const palette = getAppPalette(theme, mode)

      expect(palette.PageBackground).toBe(
        theme.semantic.color.background.neutral100,
      )
      expect(palette.TextOnPrimary).toBe(
        mode === 'light'
          ? theme.semantic.color.text.neutral100
          : theme.semantic.color.text.neutral950,
      )
    })
  })

  it('should keep custom colors that have no close token', () => {
    expect(getAppPalette(appThemes.light, 'light').Primary).toBe('#3953c3')
    expect(getAppPalette(appThemes.dark, 'dark').Primary).toBe('#8ba2ff')
  })

  it('should follow theme overrides for theme-backed colors', () => {
    const overridden = {
      ...appThemes.light,
      semantic: {
        ...appThemes.light.semantic,
        color: {
          ...appThemes.light.semantic.color,
          background: {
            ...appThemes.light.semantic.color.background,
            neutral100: '#fafafa',
          },
        },
      },
    }

    expect(getAppPalette(overridden, 'light').EmptyShade).toBe('#fafafa')
  })

  it('should keep the dark panel lighter than the striped table rows', () => {
    expect(getAppPalette(appThemes.dark, 'dark').EmptyShade).toBe('#202020')
  })

  it('should build the variable name from the palette key', () => {
    expect(getColorVarName('Primary')).toBe('--riColorPrimary')
  })
})
