import { WhatsNewVersion } from './types'
import { version3120 } from './versions/v3.12.0'
import { version3102 } from './versions/v3.10.2'
import { version3100 } from './versions/v3.10.0'
import { version380 } from './versions/v3.8.0'
import { version360 } from './versions/v3.6.0'
import { version341 } from './versions/v3.4.1'
import { version320 } from './versions/v3.2.0'

// One module per release — add the new version here in each release PR.
export const WHATS_NEW_VERSIONS: WhatsNewVersion[] = [
  version3120,
  version3102,
  version3100,
  version380,
  version360,
  version341,
  version320,
]

export * from './types'
