import React from 'react'
import { cloneDeep } from 'lodash'
import { faker } from '@faker-js/faker'
import { combineReducers, configureStore } from '@reduxjs/toolkit'

import {
  act,
  fireEvent,
  mockedStore,
  mockStore,
  render,
  screen,
} from 'uiSrc/utils/test-utils'
import sshHostKeyReducer, {
  closeSshHostKeyDialog,
} from 'uiSrc/slices/app/ssh-host-key'
import {
  askToTrustSshHostKey,
  resolveSshHostKeyRequest,
  SshHostKeyRejection,
} from 'uiSrc/utils/ssh-host-key'

import { SshHostKeyDialog, TRUST_CLICK_GUARD_MS } from './SshHostKeyDialog'

jest.mock('uiSrc/utils/ssh-host-key', () => {
  const actual = jest.requireActual('uiSrc/utils/ssh-host-key')
  return {
    ...actual,
    resolveSshHostKeyRequest: jest.fn(actual.resolveSshHostKeyRequest),
  }
})

const buildRejection = (
  kind: SshHostKeyRejection['kind'],
): SshHostKeyRejection => ({
  kind,
  details: {
    host: faker.internet.domainName(),
    port: faker.internet.port(),
    keyType: faker.helpers.arrayElement(['ssh-ed25519', 'ssh-rsa']),
    fingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
    ...(kind === 'changed' && {
      expectedFingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
    }),
  },
})

const renderComponent = (store?: ReturnType<typeof mockStore>) =>
  render(<SshHostKeyDialog />, store ? { store } : undefined)

const armTrust = () => {
  act(() => {
    jest.advanceTimersByTime(TRUST_CLICK_GUARD_MS)
  })
}

const renderDialog = (rejection: SshHostKeyRejection) => {
  const dispatch = jest.fn()
  const trusted = askToTrustSshHostKey(dispatch as never, rejection)
  const request = dispatch.mock.calls[0][0].payload

  const state = cloneDeep(mockedStore.getState())
  state.app.sshHostKey = { request, queue: [] }
  const store = mockStore(state)

  renderComponent(store)

  return { trusted, store, request }
}

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

describe('SshHostKeyDialog', () => {
  it('renders nothing without a request', () => {
    renderComponent()

    expect(screen.queryByTestId('ssh-host-key-dialog')).not.toBeInTheDocument()
  })

  describe('unknown host', () => {
    it('shows the host, key type and fingerprint', () => {
      const rejection = buildRejection('unknown')
      renderDialog(rejection)
      const { host, port, keyType, fingerprint } = rejection.details

      expect(screen.getByText('Trust this SSH host?')).toBeInTheDocument()
      expect(
        screen.getByText(new RegExp(`${host}:${port} is not known yet`)),
      ).toBeInTheDocument()
      expect(screen.getByText(keyType)).toBeInTheDocument()
      expect(screen.getByTestId('ssh-host-key-fingerprint')).toHaveTextContent(
        fingerprint,
      )
      expect(
        screen.queryByTestId('ssh-host-key-expected-fingerprint'),
      ).not.toBeInTheDocument()
    })

    it('resolves true and closes on Trust', async () => {
      const { trusted, store, request } = renderDialog(
        buildRejection('unknown'),
      )

      armTrust()
      fireEvent.click(screen.getByTestId('ssh-host-key-trust-btn'))

      await expect(trusted).resolves.toBe(true)
      expect(store.getActions()).toContainEqual(
        closeSshHostKeyDialog(request.id),
      )
    })

    it('resolves false and closes on Cancel', async () => {
      const { trusted, store, request } = renderDialog(
        buildRejection('unknown'),
      )

      fireEvent.click(screen.getByTestId('ssh-host-key-cancel-btn'))

      await expect(trusted).resolves.toBe(false)
      expect(store.getActions()).toContainEqual(
        closeSshHostKeyDialog(request.id),
      )
    })

    it('treats Escape as Cancel', async () => {
      const { trusted, store, request } = renderDialog(
        buildRejection('unknown'),
      )

      fireEvent.keyDown(screen.getByTestId('ssh-host-key-dialog'), {
        key: 'Escape',
        code: 'Escape',
      })

      await expect(trusted).resolves.toBe(false)
      expect(store.getActions()).toContainEqual(
        closeSshHostKeyDialog(request.id),
      )
    })

    it('treats the close button as Cancel', async () => {
      const { trusted, store, request } = renderDialog(
        buildRejection('unknown'),
      )

      fireEvent.click(screen.getByTestId('ssh-host-key-close-btn'))

      await expect(trusted).resolves.toBe(false)
      expect(store.getActions()).toContainEqual(
        closeSshHostKeyDialog(request.id),
      )
    })
  })

  describe('changed host', () => {
    it('shows the warning and both fingerprints', () => {
      const rejection = buildRejection('changed')
      renderDialog(rejection)
      const { fingerprint, expectedFingerprint } = rejection.details

      expect(screen.getByText('SSH host key changed')).toBeInTheDocument()
      expect(
        screen.getByText(/does not match the expected one/),
      ).toBeInTheDocument()
      expect(screen.getByTestId('ssh-host-key-fingerprint')).toHaveTextContent(
        fingerprint,
      )
      expect(
        screen.getByTestId('ssh-host-key-expected-fingerprint'),
      ).toHaveTextContent(expectedFingerprint as string)
    })

    it('labels the trust button "Trust new key"', () => {
      renderDialog(buildRejection('changed'))

      expect(screen.getByTestId('ssh-host-key-trust-btn')).toHaveTextContent(
        'Trust new key',
      )
    })
  })
})

describe('SshHostKeyDialog with queued requests', () => {
  const setup = () => {
    const store = configureStore({
      reducer: { app: combineReducers({ sshHostKey: sshHostKeyReducer }) },
    })
    const first = askToTrustSshHostKey(
      store.dispatch as never,
      buildRejection('unknown'),
    )
    const second = askToTrustSshHostKey(
      store.dispatch as never,
      buildRejection('changed'),
    )
    const secondSettled = jest.fn()
    second.then(secondSettled)
    renderComponent(store as never)

    return { store, first, second, secondSettled }
  }

  it.each(['trust', 'cancel'])(
    'keeps the queued request pending after a double %s on the first',
    async (action) => {
      const { store, first, secondSettled } = setup()
      const staleButton = screen.getByTestId(`ssh-host-key-${action}-btn`)

      const resolveSpy = resolveSshHostKeyRequest as jest.Mock
      resolveSpy.mockClear()

      armTrust()
      act(() => {
        fireEvent.click(staleButton)
        fireEvent.click(staleButton)
      })

      expect(resolveSpy).toHaveBeenCalledTimes(1)
      await expect(first).resolves.toBe(action === 'trust')
      expect(secondSettled).not.toHaveBeenCalled()
      expect(store.getState().app.sshHostKey.request?.kind).toBe('changed')
      expect(screen.getByText('SSH host key changed')).toBeInTheDocument()
    },
  )

  it('shows the queued request next and resolves it on its own action', async () => {
    const { first, second } = setup()

    fireEvent.click(screen.getByTestId('ssh-host-key-cancel-btn'))
    await expect(first).resolves.toBe(false)

    armTrust()
    fireEvent.click(screen.getByTestId('ssh-host-key-trust-btn'))
    await expect(second).resolves.toBe(true)
    expect(screen.queryByTestId('ssh-host-key-dialog')).not.toBeInTheDocument()
  })

  it('ignores a Trust click right after the next request appears', async () => {
    const { first, second, secondSettled } = setup()

    fireEvent.click(screen.getByTestId('ssh-host-key-cancel-btn'))
    await expect(first).resolves.toBe(false)

    fireEvent.click(screen.getByTestId('ssh-host-key-trust-btn'))

    expect(secondSettled).not.toHaveBeenCalled()
    expect(screen.getByText('SSH host key changed')).toBeInTheDocument()

    armTrust()
    fireEvent.click(screen.getByTestId('ssh-host-key-trust-btn'))
    await expect(second).resolves.toBe(true)
  })
})
