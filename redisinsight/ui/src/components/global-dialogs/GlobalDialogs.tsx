import React from 'react'
import {
  FeatureFlagComponent,
  OAuthSelectAccountDialog,
  OAuthSelectPlan,
  OAuthSsoDialog,
} from 'uiSrc/components'
import { FeatureFlags } from 'uiSrc/constants'
import WhatsNewModal from 'uiSrc/components/whats-new'
import { SshHostKeyDialog } from 'uiSrc/components/ssh-host-key-dialog'

const GlobalDialogs = () => (
  <>
    <FeatureFlagComponent name={FeatureFlags.cloudSso}>
      <OAuthSelectAccountDialog />
      <OAuthSelectPlan />
      <OAuthSsoDialog />
    </FeatureFlagComponent>
    <WhatsNewModal />
    <SshHostKeyDialog />
  </>
)

export default GlobalDialogs
