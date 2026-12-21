import { merge } from 'lodash'
import { themesDefault } from '@redis-ui/styles'
import type { Theme } from '@redis-ui/styles'

export type AppTheme = Theme
export type ThemeMode = 'light' | 'dark'

type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> }

// Token values that differ from the library theme. This is the only place to
// change a color, spacing or font value for the whole app.
const THEME_OVERRIDES: Record<ThemeMode, DeepPartial<AppTheme>> = {
  light: {},
  dark: {},
}

const createAppTheme = (mode: ThemeMode): AppTheme =>
  merge({}, themesDefault[mode], THEME_OVERRIDES[mode])

export const appThemes: Record<ThemeMode, AppTheme> = {
  light: createAppTheme('light'),
  dark: createAppTheme('dark'),
}

export const getAppTheme = (mode: ThemeMode): AppTheme => appThemes[mode]
