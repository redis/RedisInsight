import { v4 as uuidv4 } from 'uuid'

import { CustomErrorCodes } from 'uiSrc/constants'
import { openSshHostKeyDialog } from 'uiSrc/slices/app/ssh-host-key'
import type { AppDispatch } from 'uiSrc/slices/store'

export type SshHostKeyRejectionKind = 'unknown' | 'changed'

export interface SshHostKeyDetails {
  host: string
  port: number
  keyType: string
  fingerprint: string
  expectedFingerprint?: string
}

export interface SshHostKeyRejection {
  kind: SshHostKeyRejectionKind
  details: SshHostKeyDetails
}

const KIND_BY_CODE: Partial<Record<number, SshHostKeyRejectionKind>> = {
  [CustomErrorCodes.SshHostKeyUnknown]: 'unknown',
  [CustomErrorCodes.SshHostKeyChanged]: 'changed',
}

const pendingRequests = new Map<string, (isTrusted: boolean) => void>()

const isString = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0

const toDetails = (resource: unknown): SshHostKeyDetails | null => {
  if (!resource || typeof resource !== 'object') return null

  const { host, port, keyType, fingerprint, expectedFingerprint } =
    resource as Record<string, unknown>
  const portNumber =
    typeof port === 'string' && port.trim() ? Number(port) : port

  if (
    !isString(host) ||
    !Number.isInteger(portNumber) ||
    !isString(keyType) ||
    !isString(fingerprint) ||
    (expectedFingerprint !== undefined &&
      typeof expectedFingerprint !== 'string')
  ) {
    return null
  }

  return {
    host,
    port: portNumber as number,
    keyType,
    fingerprint,
    ...(expectedFingerprint !== undefined && { expectedFingerprint }),
  }
}

export const getSshHostKeyRejection = (
  error: unknown,
): SshHostKeyRejection | null => {
  const data = (error as { response?: { data?: Record<string, unknown> } })
    ?.response?.data
  const kind = KIND_BY_CODE[data?.errorCode as number]
  const details = toDetails(data?.resource)

  if (!kind || !details) return null
  if (kind === 'changed' && !details.expectedFingerprint) return null

  return { kind, details }
}

export const askToTrustSshHostKey = (
  dispatch: AppDispatch,
  rejection: SshHostKeyRejection,
): Promise<boolean> =>
  new Promise((resolve) => {
    const id = uuidv4()
    pendingRequests.set(id, resolve)
    dispatch(openSshHostKeyDialog({ id, ...rejection }))
  })

export const resolveSshHostKeyRequest = (
  id: string,
  isTrusted: boolean,
): void => {
  const resolve = pendingRequests.get(id)
  if (!resolve) return

  pendingRequests.delete(id)
  resolve(isTrusted)
}
