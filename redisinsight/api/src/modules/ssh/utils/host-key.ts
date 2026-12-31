import { createHash } from 'crypto';

export enum SshHostKeyPolicy {
  AcceptNew = 'accept-new',
  Strict = 'strict',
  Off = 'off',
}

export type HostKeyDecision = 'accept' | 'learn' | 'unknown' | 'changed';

export interface SshHostKeyDetails {
  host: string;
  port: number;
  keyType: string;
  fingerprint: string;
  expectedFingerprint?: string;
}

const FINGERPRINT_PREFIX = 'SHA256:';
const UINT32_BYTES = 4;

// SHA-256 digest as unpadded base64 is 43 characters
export const SSH_HOST_KEY_FINGERPRINT_REGEX = /^SHA256:[A-Za-z0-9+/]{43}$/;

const findSshHostKeyPolicy = (value?: string) =>
  Object.values(SshHostKeyPolicy).find(
    (item) => item === value?.trim().toLowerCase(),
  );

export const parseSshHostKeyPolicy = (value?: string): SshHostKeyPolicy =>
  findSshHostKeyPolicy(value) ?? SshHostKeyPolicy.AcceptNew;

// A non-empty value that names no policy falls back to accept-new
export const isInvalidSshHostKeyPolicy = (value?: string): boolean =>
  !!value?.trim() && !findSshHostKeyPolicy(value);

// Same format as `ssh-keygen -lf`: SHA-256 of the raw key blob, unpadded base64
export const getHostKeyFingerprint = (key: Buffer): string =>
  `${FINGERPRINT_PREFIX}${createHash('sha256')
    .update(key)
    .digest('base64')
    .replace(/=+$/, '')}`;

// The key blob starts with the key type as an SSH string (uint32 length + bytes)
export const getHostKeyType = (key: Buffer): string => {
  const length = key.readUInt32BE(0);

  return key.subarray(UINT32_BYTES, UINT32_BYTES + length).toString('utf8');
};

export const normalizeHostKeyFingerprint = (value: string): string => {
  const trimmed = value.trim().replace(/=+$/, '');

  return trimmed.toUpperCase().startsWith(FINGERPRINT_PREFIX)
    ? `${FINGERPRINT_PREFIX}${trimmed.slice(FINGERPRINT_PREFIX.length)}`
    : trimmed;
};

export const decideHostKey = ({
  stored,
  presented,
  prompt,
  policy,
}: {
  stored?: string | null;
  presented: string;
  prompt: boolean;
  policy: SshHostKeyPolicy;
}): HostKeyDecision => {
  if (policy === SshHostKeyPolicy.Off) {
    return 'accept';
  }

  if (stored) {
    return normalizeHostKeyFingerprint(stored) ===
      normalizeHostKeyFingerprint(presented)
      ? 'accept'
      : 'changed';
  }

  return prompt || policy === SshHostKeyPolicy.Strict ? 'unknown' : 'learn';
};
