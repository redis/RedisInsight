import { faker } from '@faker-js/faker'

import { CustomErrorCodes } from 'uiSrc/constants'
import { openSshHostKeyDialog } from 'uiSrc/slices/app/ssh-host-key'
import {
  askToTrustSshHostKey,
  getSshHostKeyRejection,
  resolveSshHostKeyRequest,
  SshHostKeyDetails,
  SshHostKeyRejection,
} from './sshHostKey'

const buildDetails = (): SshHostKeyDetails => ({
  host: faker.internet.domainName(),
  port: faker.internet.port(),
  keyType: faker.helpers.arrayElement(['ssh-ed25519', 'ssh-rsa']),
  fingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
})

const buildError = (errorCode: number, resource?: unknown) => ({
  response: { status: 400, data: { errorCode, resource } },
})

describe('getSshHostKeyRejection', () => {
  it('maps the unknown host code', () => {
    const details = buildDetails()

    expect(
      getSshHostKeyRejection(
        buildError(CustomErrorCodes.SshHostKeyUnknown, details),
      ),
    ).toEqual({ kind: 'unknown', details })
  })

  it('maps the changed host code with the expected fingerprint', () => {
    const details = {
      ...buildDetails(),
      expectedFingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
    }

    expect(
      getSshHostKeyRejection(
        buildError(CustomErrorCodes.SshHostKeyChanged, details),
      ),
    ).toEqual({ kind: 'changed', details })
  })

  it('returns null for other codes', () => {
    expect(
      getSshHostKeyRejection(buildError(11_600, buildDetails())),
    ).toBeNull()
  })

  it('returns null without a resource', () => {
    expect(
      getSshHostKeyRejection(buildError(CustomErrorCodes.SshHostKeyUnknown)),
    ).toBeNull()
  })

  it.each([
    ['a non-object resource', 'text'],
    ['a missing host', { ...buildDetails(), host: undefined }],
    ['a non-numeric port', { ...buildDetails(), port: 'abc' }],
    ['a missing keyType', { ...buildDetails(), keyType: undefined }],
    ['a missing fingerprint', { ...buildDetails(), fingerprint: 1 }],
    [
      'a non-string expectedFingerprint',
      { ...buildDetails(), expectedFingerprint: 5 },
    ],
    ['a changed key without an expectedFingerprint', { ...buildDetails() }],
    [
      'a changed key with an empty expectedFingerprint',
      { ...buildDetails(), expectedFingerprint: '' },
    ],
  ])('returns null for %s', (_, resource) => {
    expect(
      getSshHostKeyRejection(
        buildError(CustomErrorCodes.SshHostKeyChanged, resource),
      ),
    ).toBeNull()
  })

  it('accepts a numeric string port', () => {
    const details = buildDetails()

    expect(
      getSshHostKeyRejection(
        buildError(CustomErrorCodes.SshHostKeyUnknown, {
          ...details,
          port: '2222',
        }),
      ),
    ).toEqual({ kind: 'unknown', details: { ...details, port: 2222 } })
  })

  it.each([new Error('boom'), null, undefined, 'text'])(
    'returns null for a non-Axios error %p',
    (error) => {
      expect(getSshHostKeyRejection(error)).toBeNull()
    },
  )
})

describe('askToTrustSshHostKey', () => {
  const rejection: SshHostKeyRejection = {
    kind: 'unknown',
    details: buildDetails(),
  }

  const ask = () => {
    const dispatch = jest.fn()
    const promise = askToTrustSshHostKey(dispatch as never, rejection)
    const { payload } = dispatch.mock.calls[0][0]
    return { promise, id: payload.id as string, dispatch }
  }

  it('opens the dialog with the rejection and a request id', () => {
    const { dispatch, id } = ask()

    expect(dispatch).toHaveBeenCalledWith(
      openSshHostKeyDialog({ id, ...rejection }),
    )
    resolveSshHostKeyRequest(id, false)
  })

  it('resolves true when trusted', async () => {
    const { promise, id } = ask()

    resolveSshHostKeyRequest(id, true)

    await expect(promise).resolves.toBe(true)
  })

  it('resolves false when cancelled', async () => {
    const { promise, id } = ask()

    resolveSshHostKeyRequest(id, false)

    await expect(promise).resolves.toBe(false)
  })

  it('leaves the other request pending when one resolves', async () => {
    const first = ask()
    const second = ask()
    const secondSettled = jest.fn()
    second.promise.then(secondSettled)

    resolveSshHostKeyRequest(first.id, true)

    await expect(first.promise).resolves.toBe(true)
    await Promise.resolve()
    expect(secondSettled).not.toHaveBeenCalled()

    resolveSshHostKeyRequest(second.id, false)
    await expect(second.promise).resolves.toBe(false)
  })

  it('ignores an unknown request id', () => {
    expect(() => resolveSshHostKeyRequest('missing', true)).not.toThrow()
  })
})
