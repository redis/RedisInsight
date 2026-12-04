import React from 'react'
import { cloneDeep } from 'lodash'
import { instance, mock } from 'ts-mockito'
import reactRouterDom from 'react-router-dom'
import {
  cleanup,
  mockedStore,
  render,
  act,
  waitFor,
} from 'uiSrc/utils/test-utils'
import { MOCK_TUTORIALS_ITEMS } from 'uiSrc/constants'
import {
  EnablementAreaComponent,
  IEnablementAreaItem,
} from 'uiSrc/slices/interfaces'

import EnablementArea, { Props } from './EnablementArea'

const mockedProps = mock<Props>()

let store: typeof mockedStore

beforeEach(() => {
  cleanup()
  store = cloneDeep(mockedStore)
  store.clearActions()
})

jest.mock('uiSrc/slices/workbench/wb-tutorials', () => {
  const defaultState = jest.requireActual(
    'uiSrc/slices/workbench/wb-tutorials',
  ).initialState
  return {
    ...jest.requireActual('uiSrc/slices/workbench/wb-tutorials'),
    workbenchTutorialsSelector: jest.fn().mockReturnValue({
      ...defaultState,
    }),
  }
})

/**
 * Explore Redis tests
 *
 * @group component
 */
describe('EnablementArea', () => {
  beforeEach(() => {
    reactRouterDom.useHistory = jest.fn().mockReturnValue({ push: jest.fn() })
    reactRouterDom.useLocation = jest
      .fn()
      .mockImplementation(() => ({ search: '' }))
  })
  it('should render', () => {
    expect(
      render(
        <EnablementArea
          {...instance(mockedProps)}
          tutorials={MOCK_TUTORIALS_ITEMS}
        />,
      ),
    ).toBeTruthy()
  })

  it('should render loading', () => {
    const { queryByTestId } = render(
      <EnablementArea {...instance(mockedProps)} loading />,
    )
    const loaderEl = queryByTestId('enablementArea-loader')
    const treeViewEl = queryByTestId('enablementArea-treeView')

    expect(loaderEl).toBeInTheDocument()
    expect(treeViewEl).not.toBeInTheDocument()
  })

  it('should render Group component', () => {
    const item: IEnablementAreaItem = {
      type: EnablementAreaComponent.Group,
      id: 'quick-guides',
      label: 'Quick Guides',
      children: [
        {
          type: EnablementAreaComponent.InternalLink,
          id: 'document-capabilities',
          label: 'Document Capabilities',
          args: {
            path: 'static/workbench/quick-guides/document-capabilities.html',
          },
        },
      ],
    }

    const { queryByTestId } = render(
      <EnablementArea {...instance(mockedProps)} tutorials={[item]} />,
    )

    expect(queryByTestId('accordion-quick-guides')).toBeInTheDocument()
  })
  it('should render InternalLink component', () => {
    const item = {
      type: EnablementAreaComponent.InternalLink,
      id: 'internal-page',
      label: 'Internal Page',
      args: {
        path: 'static/workbench/quick-guides/document-capabilities.html',
      },
    }
    const { queryByTestId } = render(
      <EnablementArea {...instance(mockedProps)} tutorials={[item]} />,
    )

    expect(queryByTestId('internal-link-internal-page')).toBeInTheDocument()
  })

  it('should find guide and push proper search path', async () => {
    const search = '?guidePath=quick-guides/working-with-json.html'

    const pushMock = jest.fn()
    reactRouterDom.useHistory = jest
      .fn()
      .mockReturnValueOnce({ push: pushMock })
    reactRouterDom.useLocation = jest
      .fn()
      .mockImplementationOnce(() => ({ search }))

    await act(() => {
      render(
        <EnablementArea
          {...instance(mockedProps)}
          tutorials={MOCK_TUTORIALS_ITEMS}
          onOpenInternalPage={jest.fn}
        />,
      )
    })

    await waitFor(
      () => {
        expect(pushMock).toBeCalledWith({ search: '?path=tutorials/0/1' })
      },
      { timeout: 1000 },
    )
  })
})
