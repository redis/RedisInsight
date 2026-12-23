import styled from 'styled-components'
import { Col } from 'uiSrc/components/base/layout/flex'
import { TextInput } from 'uiSrc/components/base/inputs'
import { appThemes } from 'uiSrc/theme'

// Spacing tokens are the same in every mode.
const theme = appThemes.light

export const StyledContainer = styled(Col)<{ $isCluster?: boolean }>`
  width: ${({ $isCluster }) => ($isCluster ? '394px' : '550px')};
  padding: ${theme.core.space.space200};
  border-radius: ${theme.core.space.space050};
`

export const StyledInput = styled(TextInput)`
  width: 160px;
`
