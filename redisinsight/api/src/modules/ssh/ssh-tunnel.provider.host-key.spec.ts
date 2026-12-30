import { Logger } from '@nestjs/common';
import { faker } from '@faker-js/faker';
import * as net from 'net';
import { Connection, ParsedKey, Server as SshServer, utils } from 'ssh2';
import { mockSessionMetadata } from 'src/__mocks__';
import { Settings } from 'src/modules/settings/models/settings';
import { SettingsRepository } from 'src/modules/settings/repositories/settings.repository';
import config, { Config } from 'src/utils/config';
import { SshOptions } from 'src/modules/ssh/models/ssh-options';
import { SshTunnelProvider } from 'src/modules/ssh/ssh-tunnel.provider';
import {
  SshHostKeyChangedException,
  SshHostKeyUnknownException,
} from 'src/modules/ssh/exceptions';
import {
  getHostKeyFingerprint,
  SshHostKeyPolicy,
} from 'src/modules/ssh/utils/host-key';
import { SshTunnel } from 'src/modules/ssh/models/ssh-tunnel';

const LOCAL_HOST = '127.0.0.1';

const SSH_CONFIG = config.get('ssh') as Config['ssh'];
const defaultPolicy = SSH_CONFIG.hostKeyPolicy;

describe('SshTunnelProvider host key verification', () => {
  let provider: SshTunnelProvider;
  let server: SshServer;
  let port: number;
  let authenticated: boolean;
  let serverFingerprint: string;
  let tunnels: SshTunnel[];
  const connections: Connection[] = [];

  beforeEach(async () => {
    authenticated = false;
    tunnels = [];
    connections.length = 0;
    const hostKey = utils.generateKeyPairSync('ed25519');
    serverFingerprint = getHostKeyFingerprint(
      (utils.parseKey(hostKey.public) as ParsedKey).getPublicSSH(),
    );
    provider = new SshTunnelProvider({
      getOrCreate: jest.fn().mockResolvedValue(new Settings()),
    } as unknown as SettingsRepository);

    server = new SshServer({ hostKeys: [hostKey.private] }, (connection) => {
      connections.push(connection);
      connection.on('authentication', (ctx) => {
        authenticated = true;
        ctx.accept();
      });
      connection.on('error', () => {});
    });
    await new Promise<void>((resolve) => {
      server.listen(0, LOCAL_HOST, resolve);
    });
    port = (server.address() as net.AddressInfo).port;
  });

  afterEach(async () => {
    tunnels.forEach((tunnel) => tunnel.close());
    connections.forEach((connection) => connection.end());
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  const target = { host: LOCAL_HOST, port: 6379 };
  const options = (extra: Partial<SshOptions> = {}): SshOptions =>
    ({
      host: LOCAL_HOST,
      port,
      username: faker.internet.userName(),
      password: faker.internet.password(),
      ...extra,
    }) as SshOptions;

  const open = async (sshOptions: SshOptions) => {
    const tunnel = await provider.createTunnel(
      target,
      sshOptions,
      mockSessionMetadata,
    );
    tunnels.push(tunnel);
    return tunnel;
  };

  const otherFingerprint = () =>
    getHostKeyFingerprint(Buffer.from(faker.string.alphanumeric(32)));

  const setPolicy = (policy: SshHostKeyPolicy) => {
    SSH_CONFIG.hostKeyPolicy = policy;
  };

  afterEach(() => setPolicy(defaultPolicy));

  it('warns when RI_SSH_HOST_KEY_POLICY is invalid', () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    const previous = process.env.RI_SSH_HOST_KEY_POLICY;
    process.env.RI_SSH_HOST_KEY_POLICY = 'stirct';

    try {
      new SshTunnelProvider({} as SettingsRepository);

      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('RI_SSH_HOST_KEY_POLICY'),
      );
    } finally {
      process.env.RI_SSH_HOST_KEY_POLICY = previous;
      if (previous === undefined) delete process.env.RI_SSH_HOST_KEY_POLICY;
      warn.mockRestore();
    }
  });

  it('rejects an unknown host key in prompt mode before authentication', async () => {
    const error = await open(options({ hostKeyPrompt: true })).catch((e) => e);

    expect(error).toBeInstanceOf(SshHostKeyUnknownException);
    expect(error.getResponse().resource).toEqual({
      host: LOCAL_HOST,
      port,
      keyType: 'ssh-ed25519',
      fingerprint: serverFingerprint,
    });
    expect(authenticated).toBe(false);
  });

  it('accepts a matching stored fingerprint', async () => {
    await open(options({ hostKeyFingerprint: serverFingerprint }));

    expect(authenticated).toBe(true);
  });

  it('accepts a matching stored fingerprint in lowercase-prefix padded form', async () => {
    const stored = `${serverFingerprint.replace('SHA256:', 'sha256:')}=`;

    await open(options({ hostKeyFingerprint: stored }));

    expect(authenticated).toBe(true);
  });

  it('rejects a different stored fingerprint with SshHostKeyChangedException', async () => {
    const stored = otherFingerprint();

    const error = await open(options({ hostKeyFingerprint: stored })).catch(
      (e) => e,
    );

    expect(error).toBeInstanceOf(SshHostKeyChangedException);
    expect(error.getResponse().resource).toEqual({
      host: LOCAL_HOST,
      port,
      keyType: 'ssh-ed25519',
      fingerprint: serverFingerprint,
      expectedFingerprint: stored,
    });
    expect(authenticated).toBe(false);
  });

  it('learns the key when none is stored and prompt is off', async () => {
    const sshOptions = options();

    await open(sshOptions);

    expect(sshOptions.hostKeyFingerprint).toEqual(serverFingerprint);
    expect(authenticated).toBe(true);
  });

  it('rejects an unknown key under strict policy even without prompt', async () => {
    setPolicy(SshHostKeyPolicy.Strict);

    await expect(open(options())).rejects.toBeInstanceOf(
      SshHostKeyUnknownException,
    );
    expect(authenticated).toBe(false);
  });

  it('connects without checks under off policy', async () => {
    setPolicy(SshHostKeyPolicy.Off);
    const stored = otherFingerprint();
    const sshOptions = options({ hostKeyFingerprint: stored });

    await open(sshOptions);

    expect(authenticated).toBe(true);
    expect(sshOptions.hostKeyFingerprint).toEqual(stored);
  });

  it('learns one fingerprint for parallel tunnels with shared sshOptions', async () => {
    const sshOptions = options();

    await Promise.all([open(sshOptions), open(sshOptions)]);

    expect(sshOptions.hostKeyFingerprint).toEqual(serverFingerprint);
  });
});
