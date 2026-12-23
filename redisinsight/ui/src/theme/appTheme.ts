import { merge } from 'lodash'
import { themes } from '@redis-ui/styles'
import type { Theme } from '@redis-ui/styles'

import { DARK_COMPONENT_COLORS } from './darkComponentColors'
import { LIGHT_COMPONENT_COLORS } from './lightComponentColors'
import { replaceBlueSurfaces } from './darkSurfaces'
import { APP_SEMANTIC_COLORS } from './semanticColors'

export type AppTheme = Theme
export type ThemeMode = 'light' | 'dark'

type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> }

const SIDEBAR_ITEM_MARGIN = '0.5rem 1rem'

// Sizes of the toggle controls. The library defaults are larger and give the
// toolbars a different height.
const TOGGLE_GEOMETRY = {
  buttonGroup: {
    padding: '0.1rem',
    button: { borderRadius: '0.4rem', borderWidth: '0px' },
  },
  toggleButton: {
    height: '2.7rem',
    padding: '0.4rem 0.6rem',
    borderRadius: '0.4rem',
  },
}

// Token values that differ from the library theme. This is the only place to
// change a color, spacing or font value for the whole app.
const THEME_OVERRIDES: Record<ThemeMode, DeepPartial<AppTheme>> = {
  light: {
    semantic: { color: APP_SEMANTIC_COLORS.light },
    globals: {
      body: { textColor: APP_SEMANTIC_COLORS.light.text.neutral700 },
      scrollbar: {
        bgColor: APP_SEMANTIC_COLORS.light.background.secondary100,
        thumb: { bgColor: APP_SEMANTIC_COLORS.light.background.secondary600 },
      },
    },
    components: {
      sideBar: { item: { margin: SIDEBAR_ITEM_MARGIN } },
      ...TOGGLE_GEOMETRY,
    },
  },
  dark: {
    semantic: { color: APP_SEMANTIC_COLORS.dark },
    globals: {
      body: {
        bgColor: APP_SEMANTIC_COLORS.dark.background.neutral100,
        textColor: APP_SEMANTIC_COLORS.dark.text.neutral700,
      },
      scrollbar: {
        bgColor: APP_SEMANTIC_COLORS.dark.background.neutral100,
        thumb: { bgColor: APP_SEMANTIC_COLORS.dark.background.neutral400 },
      },
    },
    components: {
      sideBar: { item: { margin: SIDEBAR_ITEM_MARGIN } },
      ...TOGGLE_GEOMETRY,
      modal: {
        bgColor: APP_SEMANTIC_COLORS.dark.background.neutral100,
        overlay: { bgColor: 'rgba(0, 0, 0, 0.9)' },
      },
      drawer: { overlay: { bgColor: 'rgba(26, 26, 26, 0.8)' } },
    },
  },
}

const createAppTheme = (mode: ThemeMode): AppTheme => {
  const theme = merge(
    {},
    themes[mode],
    mode === 'dark' ? DARK_COMPONENT_COLORS : LIGHT_COMPONENT_COLORS,
    THEME_OVERRIDES[mode],
  )

  return mode === 'dark'
    ? { ...theme, components: replaceBlueSurfaces(theme.components) }
    : theme
}

export const appThemes: Record<ThemeMode, AppTheme> = {
  light: createAppTheme('light'),
  dark: createAppTheme('dark'),
}

export const getAppTheme = (mode: ThemeMode): AppTheme => appThemes[mode]
