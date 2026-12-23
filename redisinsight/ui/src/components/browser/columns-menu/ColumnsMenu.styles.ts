import styled from 'styled-components'

import { ToggleButton } from 'uiSrc/components/base/forms/buttons'
import { Checkbox } from 'uiSrc/components/base/forms/checkbox/Checkbox'

export const ColumnsButton = styled(ToggleButton)`
  padding: ${({ theme }) => theme.core.space.space050};
  border-color: transparent;
  box-shadow: none;

  /* A line box taller than the font size pushes the label above the icon centre. */
  p {
    line-height: 1;
  }
`

export const StyledCheckbox = styled(Checkbox)`
  white-space: nowrap;
`
