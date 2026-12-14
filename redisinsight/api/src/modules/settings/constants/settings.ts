export type ToggleAnalyticsReasonType =
  'none' | 'oauth-agreement' | 'google' | 'github' | 'sso' | 'user';

export enum ToggleAnalyticsReason {
  None = 'none',
  OAuthAgreement = 'oauth-agreement',
  Google = 'google',
  Github = 'github',
  Sso = 'sso',
  User = 'user',
}

export const SSH_KEEPALIVE_DEFAULT_INTERVAL_SEC = 30;
export const SSH_KEEPALIVE_DEFAULT_COUNT_MAX = 3;
export const SSH_KEEPALIVE_INTERVAL_RANGE_SEC = { min: 1, max: 3600 };
export const SSH_KEEPALIVE_COUNT_MAX_RANGE = { min: 1, max: 20 };
