import type { AppTheme, ThemeMode } from './appTheme'

/**
 * A color is either read from the theme or a literal value. Literals are
 * custom colors that have no close token in the component library palette.
 */
type ColorSource = string | ((theme: AppTheme) => string)

const bg = (theme: AppTheme) => theme.semantic.color.background
const text = (theme: AppTheme) => theme.semantic.color.text

export const COLOR_VAR_PREFIX = '--riColor'

export const PALETTE_KEYS = [
  'PageBackground',
  'EmptyShade',
  'LightestShade',
  'LightShade',
  'MediumShade',
  'DarkShade',
  'FullShade',
  'Text',
  'TextSubdued',
  'TextSubduedHover',
  'TextOnPrimary',
  'Primary',
  'Secondary',
  'Success',
  'Danger',
  'DangerText',
  'Warning',
  'WarningLight',
  'Ghost',
  'TooltipBackground',
  'TooltipText',
  'ToastBackground',
  'ToastSuccessButton',
  'ToastSuccessBorder',
  'ToastDangerBackground',
  'ToastDangerBorder',
] as const

export type PaletteKey = (typeof PALETTE_KEYS)[number]

type Palette = Record<PaletteKey, ColorSource>

const LIGHT_PALETTE: Palette = {
  PageBackground: (t) => bg(t).neutral100,
  EmptyShade: (t) => bg(t).neutral100,
  LightestShade: (t) => bg(t).neutral400,
  LightShade: (t) => bg(t).neutral500,
  MediumShade: (t) => bg(t).neutral700,
  DarkShade: (t) => bg(t).secondary300,
  FullShade: '#173369',
  Text: '#173369',
  TextSubdued: (t) => text(t).neutral700,
  TextSubduedHover: '#173369',
  TextOnPrimary: (t) => text(t).neutral100,
  Primary: '#3953c3',
  Secondary: '#243dac',
  Success: '#3953c3',
  Danger: (t) => text(t).danger600,
  DangerText: '#ad0017',
  Warning: (t) => text(t).attention600,
  WarningLight: (t) => text(t).attention600,
  Ghost: '#243dac',
  TooltipBackground: (t) => bg(t).neutral100,
  TooltipText: '#173369',
  ToastBackground: '#243dac',
  ToastSuccessButton: '#5165bd',
  ToastSuccessBorder: '#5165bd',
  ToastDangerBackground: '#9e2f29',
  ToastDangerBorder: '#c7535d',
}

const DARK_PALETTE: Palette = {
  PageBackground: (t) => bg(t).neutral100,
  EmptyShade: (t) => bg(t).neutral200,
  LightestShade: (t) => bg(t).primary50,
  LightShade: (t) => bg(t).neutral400,
  MediumShade: (t) => bg(t).secondary400,
  DarkShade: (t) => bg(t).secondary300,
  FullShade: (t) => bg(t).neutral950,
  Text: '#dfe5ef',
  TextSubdued: (t) => text(t).secondary300,
  TextSubduedHover: '#dfe5ef',
  TextOnPrimary: (t) => text(t).neutral950,
  Primary: '#8ba2ff',
  Secondary: '#465282',
  Success: '#8ba2ff',
  Danger: '#ff6280',
  DangerText: '#ff6280',
  Warning: '#b12d26',
  WarningLight: '#d8ab52',
  Ghost: (t) => text(t).neutral950,
  TooltipBackground: '#333d4f',
  TooltipText: (t) => text(t).neutral950,
  ToastBackground: '#333d4f',
  ToastSuccessButton: '#637084',
  ToastSuccessBorder: '#7989a3',
  ToastDangerBackground: '#9e2f29',
  ToastDangerBorder: '#e8524a',
}

const PALETTES: Record<ThemeMode, Palette> = {
  light: LIGHT_PALETTE,
  dark: DARK_PALETTE,
}

const resolve = (source: ColorSource, theme: AppTheme): string =>
  typeof source === 'function' ? source(theme) : source

export const getColorVarName = (key: PaletteKey): string =>
  `${COLOR_VAR_PREFIX}${key}`

/** Resolved colors of the app palette, keyed by palette key. */
export const getAppPalette = (
  theme: AppTheme,
  mode: ThemeMode,
): Record<PaletteKey, string> =>
  Object.fromEntries(
    PALETTE_KEYS.map((key) => [key, resolve(PALETTES[mode][key], theme)]),
  ) as Record<PaletteKey, string>

/** CSS custom properties for the app palette, keyed by variable name. */
export const getColorVars = (
  theme: AppTheme,
  mode: ThemeMode,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(getAppPalette(theme, mode)).map(([key, value]) => [
      getColorVarName(key as PaletteKey),
      value,
    ]),
  )
