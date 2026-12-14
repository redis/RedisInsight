import { Settings } from 'src/modules/settings/models/settings';
import {
  isKeepaliveEnabled,
  resolveKeepalive,
} from 'src/modules/ssh/ssh-keepalive';

describe('resolveKeepalive', () => {
  it.each([
    ['no env and no stored settings', {}, undefined],
    ['toggle null', {}, { sshKeepalive: null } as unknown as Settings['data']],
    [
      'toggle off with stored values',
      {},
      { sshKeepalive: false, sshKeepaliveInterval: 10 },
    ],
  ])('should be off with %s', (_, env, data) => {
    expect(resolveKeepalive(env, data)).toEqual({
      keepaliveInterval: 0,
      keepaliveCountMax: 3,
    });
  });

  it('should use the defaults when the toggle is on without values', () => {
    expect(resolveKeepalive({}, { sshKeepalive: true })).toEqual({
      keepaliveInterval: 30_000,
      keepaliveCountMax: 3,
    });
  });

  it('should convert the stored interval from seconds', () => {
    expect(
      resolveKeepalive(
        {},
        {
          sshKeepalive: true,
          sshKeepaliveInterval: 10,
          sshKeepaliveCountMax: 5,
        },
      ),
    ).toEqual({ keepaliveInterval: 10_000, keepaliveCountMax: 5 });
  });

  it('should let the env interval win over the toggle and stored values', () => {
    expect(
      resolveKeepalive(
        { keepaliveInterval: 60_000 },
        { sshKeepalive: false, sshKeepaliveInterval: 10 },
      ).keepaliveInterval,
    ).toEqual(60_000);
  });

  it('should keep keepalive off when env interval is 0 even if the toggle is on', () => {
    expect(
      resolveKeepalive({ keepaliveInterval: 0 }, { sshKeepalive: true })
        .keepaliveInterval,
    ).toEqual(0);
  });

  it('should let the env retries win over stored retries', () => {
    expect(
      resolveKeepalive({ keepaliveCountMax: 7 }, { sshKeepaliveCountMax: 2 })
        .keepaliveCountMax,
    ).toEqual(7);
  });

  it('should clamp out-of-range stored values', () => {
    expect(
      resolveKeepalive(
        {},
        {
          sshKeepalive: true,
          sshKeepaliveInterval: 99_999,
          sshKeepaliveCountMax: 0,
        },
      ),
    ).toEqual({ keepaliveInterval: 3_600_000, keepaliveCountMax: 1 });
  });

  it('should fall back to the defaults for non-numeric stored values', () => {
    expect(
      resolveKeepalive(
        {},
        {
          sshKeepalive: true,
          sshKeepaliveInterval: 'x',
          sshKeepaliveCountMax: 'y',
        },
      ),
    ).toEqual({ keepaliveInterval: 30_000, keepaliveCountMax: 3 });
  });
});

describe('isKeepaliveEnabled', () => {
  it.each([
    ['env unset and toggle on', {}, { sshKeepalive: true }, true],
    ['env unset and toggle off', {}, { sshKeepalive: false }, false],
    ['env unset and no settings', {}, undefined, false],
    [
      'env interval above 0 and toggle off',
      { keepaliveInterval: 1_000 },
      { sshKeepalive: false },
      true,
    ],
    [
      'env interval 0 and toggle on',
      { keepaliveInterval: 0 },
      { sshKeepalive: true },
      false,
    ],
  ])('should be effective with %s', (_, env, data, expected) => {
    expect(isKeepaliveEnabled(env, data)).toBe(expected);
  });
});
