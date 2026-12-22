import type { AppTheme } from 'uiSrc/theme'
import styled from 'styled-components'
import { scrollbarStyles } from 'uiSrc/styles/mixins'

export const ClusterDetailsPageWrapper = styled.div`
  ${scrollbarStyles()};
  height: 100%;
  padding: 0 ${({ theme }: { theme: AppTheme }) => theme.core.space.space200};
`
