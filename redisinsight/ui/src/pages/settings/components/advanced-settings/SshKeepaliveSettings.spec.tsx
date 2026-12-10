import React from 'react'
import { faker } from '@faker-js/faker'
import { cloneDeep } from 'lodash'
import {
  cleanup,
  fireEvent,
  initialStateDefault,
  mockStore,
  render,
  screen,
  userEvent,
  waitFor,
} from 'uiSrc/utils/test-utils'
import { updateUserConfigSettingsAction } from 'uiSrc/slices/user/user-settings'
import SshKeepaliveSettings from './SshKeepaliveSettings'

jest.mock('uiSrc/slices/user/user-settings', () => ({
  ...jest.requireActual('uiSrc/slices/user/user-settings'),
  updateUserConfigSettingsAction: jest.fn(() => ({ type: 'noop' })),
}))

const buildState = (config: Record<string, unknown> = {}) => {
  const state = cloneDeep(initialStateDefault)
  state.user.settings.config = {
    scanThreshold: 10000,
    batchSize: 5,
    sshKeepalive: null,
    sshKeepaliveEnabled: !!config.sshKeepalive,
    sshKeepaliveInterval: 30,
    sshKeepaliveCountMax: 3,
    sshKeepaliveIntervalOverridden: false,
    sshKeepaliveCountMaxOverridden: false,
    ...config,
  } as never
  return state
}

const renderWith = (config: Record<string, unknown> = {}) =>
  render(<SshKeepaliveSettings />, {
    store: mockStore(buildState(config)),
  })

describe('SshKeepaliveSettings', () => {
  beforeEach(() => {
    cleanup()
    jest.clearAllMocks()
  })

  it('should hide the value fields while the switch is off', () => {
    renderWith({ sshKeepalive: null })

    expect(screen.getByTestId('switch-ssh-keepalive')).toBeInTheDocument()
    expect(screen.queryByTestId('ssh-keepalive-interval-value')).toBeNull()
    expect(screen.queryByTestId('ssh-keepalive-retries-value')).toBeNull()
  })

  it('should show the stored interval and retries while the switch is on', () => {
    const interval = faker.number.int({ min: 1, max: 3600 })
    const retries = faker.number.int({ min: 1, max: 20 })
    renderWith({
      sshKeepalive: true,
      sshKeepaliveInterval: interval,
      sshKeepaliveCountMax: retries,
    })

    expect(
      screen.getByTestId('ssh-keepalive-interval-value'),
    ).toHaveTextContent(`${interval}`)
    expect(screen.getByTestId('ssh-keepalive-retries-value')).toHaveTextContent(
      `${retries}`,
    )
  })

  it('should show the switch on and disabled when the environment interval enables keepalive', () => {
    renderWith({
      sshKeepalive: null,
      sshKeepaliveEnabled: true,
      sshKeepaliveIntervalOverridden: true,
    })

    const toggle = screen.getByTestId('switch-ssh-keepalive')
    expect(toggle).toBeDisabled()
    expect(toggle).toBeChecked()
    expect(
      screen.getByTestId('ssh-keepalive-switch-env-note'),
    ).toBeInTheDocument()
    expect(
      screen.getByTestId('ssh-keepalive-retries-value'),
    ).toBeInTheDocument()
  })

  it('should hide the fields when the environment interval turns keepalive off', () => {
    renderWith({
      sshKeepalive: true,
      sshKeepaliveEnabled: false,
      sshKeepaliveIntervalOverridden: true,
    })

    expect(screen.getByTestId('switch-ssh-keepalive')).not.toBeChecked()
    expect(screen.getByTestId('switch-ssh-keepalive')).toBeDisabled()
    expect(screen.queryByTestId('ssh-keepalive-retries-value')).toBeNull()
  })

  it('should save the toggle', async () => {
    renderWith({ sshKeepalive: null })

    await userEvent.click(screen.getByTestId('switch-ssh-keepalive'))

    expect(updateUserConfigSettingsAction).toHaveBeenCalledWith({
      sshKeepalive: true,
    })
  })

  it('should save an applied interval', async () => {
    renderWith({ sshKeepalive: true })

    fireEvent.click(screen.getByTestId('ssh-keepalive-interval-value'))
    fireEvent.change(screen.getByTestId('ssh-keepalive-interval-input'), {
      target: { value: '45' },
    })
    fireEvent.click(screen.getByTestId('apply-btn'))

    await waitFor(() =>
      expect(updateUserConfigSettingsAction).toHaveBeenCalledWith({
        sshKeepaliveInterval: 45,
      }),
    )
  })

  it('should clamp an interval above the maximum', async () => {
    renderWith({ sshKeepalive: true })

    fireEvent.click(screen.getByTestId('ssh-keepalive-interval-value'))
    fireEvent.change(screen.getByTestId('ssh-keepalive-interval-input'), {
      target: { value: '99999' },
    })
    fireEvent.click(screen.getByTestId('apply-btn'))

    await waitFor(() =>
      expect(updateUserConfigSettingsAction).toHaveBeenCalledWith({
        sshKeepaliveInterval: 3600,
      }),
    )
  })

  it('should not save an empty retries value', async () => {
    renderWith({ sshKeepalive: true })

    fireEvent.click(screen.getByTestId('ssh-keepalive-retries-value'))
    fireEvent.change(screen.getByTestId('ssh-keepalive-retries-input'), {
      target: { value: '' },
    })
    fireEvent.click(screen.getByTestId('apply-btn'))

    expect(updateUserConfigSettingsAction).not.toHaveBeenCalled()
  })

  it('should show the environment note instead of an editable interval', () => {
    renderWith({ sshKeepalive: true, sshKeepaliveIntervalOverridden: true })

    expect(screen.queryByTestId('ssh-keepalive-interval-value')).toBeNull()
    expect(
      screen.getByTestId('ssh-keepalive-interval-env-note'),
    ).toBeInTheDocument()
    expect(
      screen.getByTestId('ssh-keepalive-retries-value'),
    ).toBeInTheDocument()
  })

  it('should show the environment note instead of editable retries', () => {
    renderWith({ sshKeepalive: true, sshKeepaliveCountMaxOverridden: true })

    expect(screen.queryByTestId('ssh-keepalive-retries-value')).toBeNull()
    expect(
      screen.getByTestId('ssh-keepalive-retries-env-note'),
    ).toBeInTheDocument()
  })

  it('should open the info popover', async () => {
    renderWith()

    await userEvent.click(screen.getByTestId('ssh-keepalive-info'))

    expect(
      await screen.findByTestId('ssh-keepalive-info-content'),
    ).toBeInTheDocument()
  })
})
