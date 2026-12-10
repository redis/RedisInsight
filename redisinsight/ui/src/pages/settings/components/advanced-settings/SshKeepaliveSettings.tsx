import React, { useState } from 'react'

import { useAppDispatch, useAppSelector } from 'uiSrc/slices/hooks'
import {
  updateUserConfigSettingsAction,
  userSettingsConfigSelector,
} from 'uiSrc/slices/user/user-settings'
import { SettingItem } from 'uiSrc/components'
import { RiPopover } from 'uiSrc/components/base'
import { IconButton } from 'uiSrc/components/base/forms/buttons'
import { InfoIcon } from 'uiSrc/components/base/icons'
import { SwitchInput } from 'uiSrc/components/base/inputs'
import { FlexItem, Row } from 'uiSrc/components/base/layout/flex'
import { Spacer } from 'uiSrc/components/base/layout/spacer'
import { Text } from 'uiSrc/components/base/text'
import { Title } from 'uiSrc/components/base/text/Title'
import { validateNumber } from 'uiSrc/utils'
import { useTranslation } from 'uiSrc/i18n'

const INTERVAL_DEFAULT_SEC = 30
const INTERVAL_RANGE_SEC = { min: 1, max: 3600 }
const RETRIES_DEFAULT = 3
const RETRIES_RANGE = { min: 1, max: 20 }

interface EnvOverriddenProps {
  title: string
  testid: string
}

const EnvOverriddenValue = ({ title, testid }: EnvOverriddenProps) => {
  const { t } = useTranslation()

  return (
    <>
      <Title component="h5" size="S">
        {title}
      </Title>
      <Spacer size="s" />
      <Text size="M" data-testid={`${testid}-env-note`}>
        {t('settings.advanced.sshKeepalive.envNote')}
      </Text>
      <Spacer size="m" />
    </>
  )
}

const SshKeepaliveSettings = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const [isInfoOpen, setIsInfoOpen] = useState(false)
  const {
    sshKeepaliveEnabled,
    sshKeepaliveInterval = INTERVAL_DEFAULT_SEC,
    sshKeepaliveCountMax = RETRIES_DEFAULT,
    sshKeepaliveIntervalOverridden,
    sshKeepaliveCountMaxOverridden,
  } = useAppSelector(userSettingsConfigSelector) ?? {}

  const handleToggle = (checked: boolean) => {
    dispatch(updateUserConfigSettingsAction({ sshKeepalive: checked }))
  }

  const handleApply =
    (field: 'sshKeepaliveInterval' | 'sshKeepaliveCountMax') =>
    (value: string) => {
      if (!value) {
        return
      }

      dispatch(updateUserConfigSettingsAction({ [field]: +value }))
    }

  return (
    <>
      <Title component="h5" size="S">
        {t('settings.advanced.sshKeepalive.title')}
      </Title>
      <Spacer size="s" />
      <Row align="center" justify="start" gap="s">
        <FlexItem>
          <SwitchInput
            checked={!!sshKeepaliveEnabled}
            disabled={!!sshKeepaliveIntervalOverridden}
            onCheckedChange={handleToggle}
            title={t('settings.advanced.sshKeepalive.label')}
            data-testid="switch-ssh-keepalive"
          />
        </FlexItem>
        <FlexItem>
          <RiPopover
            anchorPosition="rightCenter"
            isOpen={isInfoOpen}
            closePopover={() => setIsInfoOpen(false)}
            panelPaddingSize="m"
            trigger={
              <IconButton
                icon={InfoIcon}
                size="S"
                aria-label={t('settings.advanced.sshKeepalive.infoAria')}
                onClick={() => setIsInfoOpen((isOpen) => !isOpen)}
                data-testid="ssh-keepalive-info"
              />
            }
          >
            <Text size="M" data-testid="ssh-keepalive-info-content">
              {t('settings.advanced.sshKeepalive.info')}
            </Text>
          </RiPopover>
        </FlexItem>
      </Row>
      {sshKeepaliveIntervalOverridden && (
        <>
          <Spacer size="s" />
          <Text size="M" data-testid="ssh-keepalive-switch-env-note">
            {t('settings.advanced.sshKeepalive.envNote')}
          </Text>
        </>
      )}
      <Spacer size="m" />
      {sshKeepaliveEnabled && (
        <>
          {sshKeepaliveIntervalOverridden ? (
            <EnvOverriddenValue
              title={t('settings.advanced.sshKeepalive.interval.title')}
              testid="ssh-keepalive-interval"
            />
          ) : (
            <SettingItem
              initValue={sshKeepaliveInterval.toString()}
              onApply={handleApply('sshKeepaliveInterval')}
              validation={(value) =>
                validateNumber(
                  value,
                  INTERVAL_RANGE_SEC.min,
                  INTERVAL_RANGE_SEC.max,
                )
              }
              title={t('settings.advanced.sshKeepalive.interval.title')}
              summary={t('settings.advanced.sshKeepalive.interval.summary')}
              testid="ssh-keepalive-interval"
              placeholder={`${INTERVAL_DEFAULT_SEC}`}
              label={t('settings.advanced.sshKeepalive.interval.label')}
            />
          )}
          {sshKeepaliveCountMaxOverridden ? (
            <EnvOverriddenValue
              title={t('settings.advanced.sshKeepalive.retries.title')}
              testid="ssh-keepalive-retries"
            />
          ) : (
            <SettingItem
              initValue={sshKeepaliveCountMax.toString()}
              onApply={handleApply('sshKeepaliveCountMax')}
              validation={(value) =>
                validateNumber(value, RETRIES_RANGE.min, RETRIES_RANGE.max)
              }
              title={t('settings.advanced.sshKeepalive.retries.title')}
              summary={t('settings.advanced.sshKeepalive.retries.summary')}
              testid="ssh-keepalive-retries"
              placeholder={`${RETRIES_DEFAULT}`}
              label={t('settings.advanced.sshKeepalive.retries.label')}
            />
          )}
          <Text size="S" color="subdued">
            {t('settings.advanced.sshKeepalive.appliesOnNextConnect')}
          </Text>
        </>
      )}
    </>
  )
}

export default SshKeepaliveSettings
