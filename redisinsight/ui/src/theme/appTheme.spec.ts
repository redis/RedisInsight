import { themes } from '@redis-ui/styles'

import { appThemes, getAppTheme } from './appTheme'
import { APP_SEMANTIC_COLORS } from './semanticColors'

const BLUE_SURFACE_COLORS = ['#091a23', '#0d212c', '#163341', '#2d4754']

describe('appTheme', () => {
  it.each(['light', 'dark'] as const)(
    'applies the app semantic colors over the library %s theme',
    (mode) => {
      const { semantic, components, core, globals, ...rest } = getAppTheme(mode)
      const {
        semantic: librarySemantic,
        components: libraryComponents,
        core: libraryCore,
        globals: libraryGlobals,
        ...libraryRest
      } = themes[mode]

      expect(rest).toEqual(libraryRest)
      expect(globals.body.fontFamily).toBe(libraryGlobals.body.fontFamily)
      expect({ ...core, focus: undefined }).toEqual({
        ...libraryCore,
        focus: undefined,
      })
      expect(components.sideBar.item.margin).toBe('0.5rem 1rem')
      expect(Object.keys(components)).toEqual(Object.keys(libraryComponents))
      expect(semantic.color).toEqual(APP_SEMANTIC_COLORS[mode])
      expect({ ...semantic, color: undefined }).toEqual({
        ...librarySemantic,
        color: undefined,
      })
    },
  )

  it('returns the same object on every call', () => {
    expect(getAppTheme('light')).toBe(appThemes.light)
    expect(getAppTheme('dark')).toBe(appThemes.dark)
  })

  it('does not share state with the library theme', () => {
    expect(appThemes.light).not.toBe(themes.light)
    expect(appThemes.light.semantic).not.toBe(themes.light.semantic)
  })

  it('keeps the blue library surface colors out of the dark components', () => {
    const serialized = JSON.stringify(appThemes.dark.components).toLowerCase()

    BLUE_SURFACE_COLORS.forEach((color) => {
      expect(serialized).not.toContain(color)
    })
  })

  it('uses the app background for the dark modal', () => {
    expect(appThemes.dark.components.modal.bgColor).toBe(
      APP_SEMANTIC_COLORS.dark.background.neutral100,
    )
  })

  it('uses neutral overlays for the dark modal and drawer', () => {
    expect(appThemes.dark.components.modal.overlay.bgColor).toBe(
      'rgba(0, 0, 0, 0.9)',
    )
    expect(appThemes.dark.components.drawer.overlay.bgColor).toBe(
      'rgba(26, 26, 26, 0.8)',
    )
  })

  it('keeps the app dark accents on the primary button and focus ring', () => {
    const { normal } = appThemes.dark.components.button.variants.primary

    expect(normal?.bgColor).toBe('#ffffff')
    expect(normal?.textColor).toBe('#121212')
    expect(appThemes.dark.core.focus.color).toBe('#002f47')
  })

  it('uses the app dark background and text for the document body', () => {
    const { body, scrollbar } = appThemes.dark.globals

    expect(body.bgColor).toBe(APP_SEMANTIC_COLORS.dark.background.neutral100)
    expect(body.textColor).toBe(APP_SEMANTIC_COLORS.dark.text.neutral700)
    expect(scrollbar.bgColor).toBe(
      APP_SEMANTIC_COLORS.dark.background.neutral100,
    )
  })

  it('keeps the app light accents on the primary and secondary buttons', () => {
    const { variants } = getAppTheme('light').components.button

    expect(variants.primary).toMatchObject({
      normal: { bgColor: '#091a23', textColor: '#ffffff' },
    })
    expect(variants['secondary-fill']).toMatchObject({
      normal: { bgColor: '#006e9b' },
    })
    expect(getAppTheme('light').core.focus.color).toBe('#091a23')
  })

  it('uses the app light body text and scrollbar colors', () => {
    const { body, scrollbar } = getAppTheme('light').globals

    expect(body.textColor).toBe('#4d6992')
    expect(scrollbar.bgColor).toBe('#f4f5f6')
    expect(scrollbar.thumb.bgColor).toBe('#2d4754')
  })

  it('keeps the app card border and surface in both modes', () => {
    const light = getAppTheme('light').components.card.variants.primary
    const dark = getAppTheme('dark').components.card.variants.primary

    expect(light.borderColor).toBe('#bcbec0')
    expect(dark.borderColor).toBe('#5a5a5a')
    expect(dark.bgColor).toBe('#121212')
  })

  it('keeps the app section border in both modes', () => {
    expect(getAppTheme('light').components.section.borderColor).toBe('#bcbec0')
    expect(getAppTheme('dark').components.section.borderColor).toBe('#5a5a5a')
  })

  it.each(['light', 'dark'] as const)(
    'keeps the compact toggle control sizes in %s mode',
    (mode) => {
      const { buttonGroup, toggleButton } = getAppTheme(mode).components

      expect(buttonGroup.padding).toBe('0.1rem')
      expect(buttonGroup.button.borderWidth).toBe('0px')
      expect(toggleButton.height).toBe('2.7rem')
      expect(toggleButton.padding).toBe('0.4rem 0.6rem')
    },
  )
})
