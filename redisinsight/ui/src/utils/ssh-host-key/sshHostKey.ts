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

export const getSshHostKeyRejection = (
  error: unknown,
): SshHostKeyRejection | null => {
  const data = (error as { response?: { data?: Record<string, unknown> } })
    ?.response?.data
  const kind = KIND_BY_CODE[data?.errorCode as number]
  const details = data?.resource as SshHostKeyDetails | undefined

  if (!kind || !details || typeof details !== 'object') {
    return null
  }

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
