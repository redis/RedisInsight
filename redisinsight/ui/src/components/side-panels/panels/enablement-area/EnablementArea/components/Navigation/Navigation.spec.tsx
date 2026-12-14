import React from 'react'
import { render, screen } from 'uiSrc/utils/test-utils'

import { MOCK_TUTORIALS_ITEMS } from 'uiSrc/constants'
import Navigation from './Navigation'

describe('Navigation', () => {
  it('should render', () => {
    expect(render(<Navigation tutorials={MOCK_TUTORIALS_ITEMS} />)).toBeTruthy()
  })

  it('should render the tutorials group', () => {
    render(<Navigation tutorials={MOCK_TUTORIALS_ITEMS} />)

    expect(screen.queryByTestId('accordion-tutorials')).toBeInTheDocument()
  })
})
