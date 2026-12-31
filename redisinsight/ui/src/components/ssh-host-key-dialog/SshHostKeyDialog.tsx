import React, { useCallback, useEffect, useRef, useState } from 'react'

import { Modal } from 'uiSrc/components/base/display'
import { CancelIcon } from 'uiSrc/components/base/icons'
import { Col, Row } from 'uiSrc/components/base/layout/flex'
import { Spacer } from 'uiSrc/components/base/layout'
import { Text } from 'uiSrc/components/base/text'
import {
  DestructiveButton,
  PrimaryButton,
  SecondaryButton,
} from 'uiSrc/components/base/forms/buttons'
import {
  closeSshHostKeyDialog,
  sshHostKeySelector,
} from 'uiSrc/slices/app/ssh-host-key'
import { resolveSshHostKeyRequest } from 'uiSrc/utils/ssh-host-key'
import { useAppDispatch, useAppSelector } from 'uiSrc/slices/hooks'
import { useTranslation } from 'uiSrc/i18n'

import * as S from './SshHostKeyDialog.styles'

const TEST_ID = 'ssh-host-key'

// Trust stays disabled briefly after a prompt appears, so a double click on the
// previous prompt cannot trust the next queued one.
export const TRUST_CLICK_GUARD_MS = 400

export const SshHostKeyDialog = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { request } = useAppSelector(sshHostKeySelector)

  const resolvedId = useRef<string | null>(null)
  const [armedId, setArmedId] = useState<string | null>(null)

  const requestId = request?.id

  useEffect(() => {
    if (!requestId) return undefined

    const timer = setTimeout(() => setArmedId(requestId), TRUST_CLICK_GUARD_MS)
    return () => clearTimeout(timer)
  }, [requestId])

  const handleResolve = useCallback(
    (isTrusted: boolean) => {
      if (!request || resolvedId.current === request.id) return

      resolvedId.current = request.id
      dispatch(closeSshHostKeyDialog(request.id))
      resolveSshHostKeyRequest(request.id, isTrusted)
    },
    [dispatch, request],
  )

  if (!request) return null

  const { kind, details } = request
  const isChanged = kind === 'changed'
  const { host, port, keyType, fingerprint, expectedFingerprint } = details
  const TrustButton = isChanged ? DestructiveButton : PrimaryButton

  return (
    <Modal.Compose open key={request.id}>
      <S.ModalContent
        onCancel={() => handleResolve(false)}
        data-testid={`${TEST_ID}-dialog`}
      >
        <Modal.Content.Close
          icon={CancelIcon}
          onClick={() => handleResolve(false)}
          data-testid={`${TEST_ID}-close-btn`}
        />

        <Modal.Content.Header.Compose>
          <Modal.Content.Header.Title>
            {t(
              isChanged
                ? 'sshHostKey.changed.title'
                : 'sshHostKey.unknown.title',
            )}
          </Modal.Content.Header.Title>
        </Modal.Content.Header.Compose>

        <Spacer size="l" />

        <Col gap="l">
          <Text color={isChanged ? 'danger' : 'secondary'}>
            {t(
              isChanged
                ? 'sshHostKey.changed.description'
                : 'sshHostKey.unknown.description',
              { host, port },
            )}
          </Text>

          <Col gap="s">
            <Text color="secondary" size="S">
              {t('sshHostKey.keyType')}
            </Text>
            <Text>{keyType}</Text>
          </Col>

          {isChanged && (
            <Col gap="s">
              <Text color="secondary" size="S">
                {t('sshHostKey.expectedFingerprint')}
              </Text>
              <S.Fingerprint data-testid={`${TEST_ID}-expected-fingerprint`}>
                {expectedFingerprint}
              </S.Fingerprint>
            </Col>
          )}

          <Col gap="s">
            <Text color="secondary" size="S">
              {t(
                isChanged
                  ? 'sshHostKey.presentedFingerprint'
                  : 'sshHostKey.fingerprint',
              )}
            </Text>
            <S.Fingerprint data-testid={`${TEST_ID}-fingerprint`}>
              {fingerprint}
            </S.Fingerprint>
          </Col>
        </Col>

        <Spacer size="l" />

        <Row justify="end" gap="m">
          <SecondaryButton
            size="large"
            onClick={() => handleResolve(false)}
            data-testid={`${TEST_ID}-cancel-btn`}
          >
            {t('sshHostKey.cancel')}
          </SecondaryButton>
          <TrustButton
            size="large"
            onClick={() => handleResolve(true)}
            disabled={armedId !== request.id}
            data-testid={`${TEST_ID}-trust-btn`}
          >
            {t(isChanged ? 'sshHostKey.trustNew' : 'sshHostKey.trust')}
          </TrustButton>
        </Row>
      </S.ModalContent>
    </Modal.Compose>
  )
}

export default SshHostKeyDialog
