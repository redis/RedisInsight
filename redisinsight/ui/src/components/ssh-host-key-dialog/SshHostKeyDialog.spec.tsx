import React from 'react'
import { cloneDeep } from 'lodash'
import { faker } from '@faker-js/faker'

import {
  fireEvent,
  mockedStore,
  mockStore,
  render,
  screen,
} from 'uiSrc/utils/test-utils'
import { closeSshHostKeyDialog } from 'uiSrc/slices/app/ssh-host-key'
import {
  askToTrustSshHostKey,
  SshHostKeyRejection,
} from 'uiSrc/utils/ssh-host-key'

import { SshHostKeyDialog } from './SshHostKeyDialog'

const buildRejection = (
  kind: SshHostKeyRejection['kind'],
): SshHostKeyRejection => ({
  kind,
  details: {
    host: faker.internet.domainName(),
    port: faker.internet.port(),
    keyType: 'ssh-ed25519',
    fingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
    ...(kind === 'changed' && {
      expectedFingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
    }),
  },
})

const renderDialog = (rejection: SshHostKeyRejection) => {
  const dispatch = jest.fn()
  const trusted = askToTrustSshHostKey(dispatch as never, rejection)
  const request = dispatch.mock.calls[0][0].payload

  const state = cloneDeep(mockedStore.getState())
  state.app.sshHostKey = { request, queue: [] }
  const store = mockStore(state)

  render(<SshHostKeyDialog />, { store })

  return { trusted, store }
}

describe('SshHostKeyDialog', () => {
  it('renders nothing without a request', () => {
    render(<SshHostKeyDialog />)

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
      const { trusted, store } = renderDialog(buildRejection('unknown'))

      fireEvent.click(screen.getByTestId('ssh-host-key-trust-btn'))

      await expect(trusted).resolves.toBe(true)
      expect(store.getActions()).toContainEqual(closeSshHostKeyDialog())
    })

    it('resolves false and closes on Cancel', async () => {
      const { trusted, store } = renderDialog(buildRejection('unknown'))

      fireEvent.click(screen.getByTestId('ssh-host-key-cancel-btn'))

      await expect(trusted).resolves.toBe(false)
      expect(store.getActions()).toContainEqual(closeSshHostKeyDialog())
    })

    it('treats the close button as Cancel', async () => {
      const { trusted, store } = renderDialog(buildRejection('unknown'))

      fireEvent.click(screen.getByTestId('ssh-host-key-close-btn'))

      await expect(trusted).resolves.toBe(false)
      expect(store.getActions()).toContainEqual(closeSshHostKeyDialog())
    })
  })

  describe('changed host', () => {
    it('shows the warning and both fingerprints', () => {
      const rejection = buildRejection('changed')
      renderDialog(rejection)
      const { fingerprint, expectedFingerprint } = rejection.details

      expect(screen.getByText('SSH host key changed')).toBeInTheDocument()
      expect(
        screen.getByText(/does not match the saved one/),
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
