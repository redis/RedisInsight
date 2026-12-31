import { faker } from '@faker-js/faker';
import {
  decideHostKey,
  getHostKeyFingerprint,
  getHostKeyType,
  isInvalidSshHostKeyPolicy,
  HostKeyDecision,
  normalizeHostKeyFingerprint,
  parseSshHostKeyPolicy,
  SshHostKeyPolicy,
} from 'src/modules/ssh/utils/host-key';

// Public key line and fingerprint produced by `ssh-keygen -t ed25519` and `ssh-keygen -lf`
const KEY_BLOB = Buffer.from(
  'AAAAC3NzaC1lZDI1NTE5AAAAIBgExU6Eda8IZjSus2aGyOUVn9PcJJjwwyBKujn8s3Ui',
  'base64',
);
const KEY_FINGERPRINT = 'SHA256:uJySugzbcmm5WvIXs7PguyLTFSLNXrHu9tjILL3gKAQ';

describe('ssh host key utils', () => {
  describe('getHostKeyFingerprint', () => {
    it('should match the ssh-keygen fingerprint', () => {
      expect(getHostKeyFingerprint(KEY_BLOB)).toEqual(KEY_FINGERPRINT);
    });
  });

  describe('getHostKeyType', () => {
    it('should return the key type from the blob', () => {
      expect(getHostKeyType(KEY_BLOB)).toEqual('ssh-ed25519');
    });
  });

  describe('normalizeHostKeyFingerprint', () => {
    it('should trim, upper-case the prefix and strip padding', () => {
      expect(normalizeHostKeyFingerprint(' sha256:abc= ')).toEqual(
        'SHA256:abc',
      );
    });
  });

  describe('parseSshHostKeyPolicy', () => {
    it.each([
      [undefined, SshHostKeyPolicy.AcceptNew],
      ['', SshHostKeyPolicy.AcceptNew],
      ['bogus', SshHostKeyPolicy.AcceptNew],
      ['strict', SshHostKeyPolicy.Strict],
      ['OFF', SshHostKeyPolicy.Off],
      ['accept-new', SshHostKeyPolicy.AcceptNew],
    ])('should parse %p as %p', (value, expected) => {
      expect(parseSshHostKeyPolicy(value)).toEqual(expected);
    });
  });

  describe('isInvalidSshHostKeyPolicy', () => {
    it.each([
      [undefined, false],
      ['', false],
      ['strict', false],
      ['stirct', true],
    ])('should report %p as invalid: %p', (value, expected) => {
      expect(isInvalidSshHostKeyPolicy(value)).toEqual(expected);
    });
  });

  describe('decideHostKey', () => {
    const presented = `SHA256:${faker.string.alphanumeric(43)}`;
    const other = `SHA256:${faker.string.alphanumeric(43)}`;

    const cases: [
      string,
      string | undefined,
      boolean,
      SshHostKeyPolicy,
      HostKeyDecision,
    ][] = [
      [
        'off with a different stored key',
        other,
        true,
        SshHostKeyPolicy.Off,
        'accept',
      ],
      [
        'off with no stored key',
        undefined,
        true,
        SshHostKeyPolicy.Off,
        'accept',
      ],
      [
        'matching, accept-new',
        presented,
        false,
        SshHostKeyPolicy.AcceptNew,
        'accept',
      ],
      ['matching, strict', presented, true, SshHostKeyPolicy.Strict, 'accept'],
      [
        'different, accept-new',
        other,
        false,
        SshHostKeyPolicy.AcceptNew,
        'changed',
      ],
      ['different, strict', other, true, SshHostKeyPolicy.Strict, 'changed'],
      [
        'none, prompt, accept-new',
        undefined,
        true,
        SshHostKeyPolicy.AcceptNew,
        'unknown',
      ],
      [
        'none, no prompt, strict',
        undefined,
        false,
        SshHostKeyPolicy.Strict,
        'unknown',
      ],
      [
        'none, no prompt, accept-new',
        undefined,
        false,
        SshHostKeyPolicy.AcceptNew,
        'learn',
      ],
    ];

    it.each(cases)(
      'should decide for %s',
      (_, stored, prompt, policy, expected) => {
        expect(decideHostKey({ stored, presented, prompt, policy })).toEqual(
          expected,
        );
      },
    );

    it('should treat a lowercase-prefix padded stored value as a match', () => {
      const stored = `${presented.replace('SHA256:', 'sha256:')}=`;

      expect(
        decideHostKey({
          stored,
          presented,
          prompt: false,
          policy: SshHostKeyPolicy.Strict,
        }),
      ).toEqual('accept');
    });
  });
});
