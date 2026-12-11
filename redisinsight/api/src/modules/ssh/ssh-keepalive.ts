import { Settings } from 'src/modules/settings/models/settings';
import {
  SSH_KEEPALIVE_COUNT_MAX_RANGE,
  SSH_KEEPALIVE_DEFAULT_COUNT_MAX,
  SSH_KEEPALIVE_DEFAULT_INTERVAL_SEC,
  SSH_KEEPALIVE_INTERVAL_RANGE_SEC,
} from 'src/modules/settings/constants/settings';

const MS_IN_SEC = 1_000;

export interface SshKeepaliveEnv {
  keepaliveInterval?: number;
  keepaliveCountMax?: number;
}

export interface SshKeepalive {
  keepaliveInterval: number;
  keepaliveCountMax: number;
}

const toClampedInt = (
  value: unknown,
  fallback: number,
  { min, max }: { min: number; max: number },
): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.round(value)))
    : fallback;

/**
 * Env var > user setting > default, per value. Interval in ms, 0 means off.
 */
export const resolveKeepalive = (
  env: SshKeepaliveEnv,
  settingsData?: Settings['data'] | null,
): SshKeepalive => {
  const data = settingsData ?? {};
  const intervalSec = toClampedInt(
    data.sshKeepaliveInterval,
    SSH_KEEPALIVE_DEFAULT_INTERVAL_SEC,
    SSH_KEEPALIVE_INTERVAL_RANGE_SEC,
  );

  const keepaliveInterval =
    env.keepaliveInterval ??
    (data.sshKeepalive === true ? intervalSec * MS_IN_SEC : 0);

  const keepaliveCountMax =
    env.keepaliveCountMax ??
    toClampedInt(
      data.sshKeepaliveCountMax,
      SSH_KEEPALIVE_DEFAULT_COUNT_MAX,
      SSH_KEEPALIVE_COUNT_MAX_RANGE,
    );

  return { keepaliveInterval, keepaliveCountMax };
};

export const isKeepaliveEnabled = (
  env: SshKeepaliveEnv,
  data: Settings['data'] = {},
): boolean => resolveKeepalive(env, data).keepaliveInterval > 0;
