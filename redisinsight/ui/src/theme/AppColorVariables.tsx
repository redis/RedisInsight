import { createGlobalStyle } from 'styled-components'

import { getAppTheme } from './appTheme'
import type { ThemeMode } from './appTheme'
import { getColorVars } from './colorPalette'

interface AppColorVariablesProps {
  $mode: ThemeMode
}

/** Publishes the app palette as CSS custom properties on the document root. */
export const AppColorVariables = createGlobalStyle<AppColorVariablesProps>`
  :root {
    ${({ $mode }) =>
      Object.entries(getColorVars(getAppTheme($mode), $mode))
        .map(([name, value]) => `${name}: ${value};`)
        .join('\n')}
  }
`
