import { createGlobalStyle } from 'styled-components'

import type { ThemeMode } from './appTheme'
import { getColorVars } from './colorPalette'

interface AppColorVariablesProps {
  $mode: ThemeMode
}

/** Publishes the app palette as CSS custom properties on the document root. */
export const AppColorVariables = createGlobalStyle<AppColorVariablesProps>`
  :root {
    ${({ theme, $mode }) =>
      Object.entries(getColorVars(theme, $mode))
        .map(([name, value]) => `${name}: ${value};`)
        .join('\n')}
  }
`
