import { faker } from '@faker-js/faker';
import { once } from 'events';
import * as net from 'net';
import { Connection, Server as SshServer, utils } from 'ssh2';
import { mockSessionMetadata } from 'src/__mocks__';
import { Settings } from 'src/modules/settings/models/settings';
import { SettingsRepository } from 'src/modules/settings/repositories/settings.repository';
import { SshOptions } from 'src/modules/ssh/models/ssh-options';
import { SshTunnel } from 'src/modules/ssh/models/ssh-tunnel';
import { SshTunnelProvider } from 'src/modules/ssh/ssh-tunnel.provider';

const LOCAL_HOST = '127.0.0.1';

interface SshTestServer {
  port: number;
  connected: Promise<Connection>;
  channelRequested: Promise<Connection>;
  close: () => Promise<void>;
}

// Accepts any login and never answers channel-open requests.
const startSshServer = async (): Promise<SshTestServer> => {
  let onConnected: (connection: Connection) => void;
  let onChannelRequested: (connection: Connection) => void;
  const connected = new Promise<Connection>((resolve) => {
    onConnected = resolve;
  });
  const channelRequested = new Promise<Connection>((resolve) => {
    onChannelRequested = resolve;
  });
  const connections: Connection[] = [];

  const server = new SshServer(
    { hostKeys: [utils.generateKeyPairSync('ed25519').private] },
    (connection) => {
      connections.push(connection);
      connection.on('authentication', (ctx) => ctx.accept());
      connection.on('ready', () => {
        onConnected(connection);
        connection.on('tcpip', () => onChannelRequested(connection));
      });
      connection.on('error', () => {});
    },
  );

  await new Promise<void>((resolve) => {
    server.listen(0, LOCAL_HOST, resolve);
  });

  return {
    port: (server.address() as net.AddressInfo).port,
    connected,
    channelRequested,
    close: () =>
      new Promise<void>((resolve) => {
        connections.forEach((connection) => connection.end());
        server.close(() => resolve());
      }),
  };
};

const connectLocal = (port: number) => {
  const socket = net.connect(port, LOCAL_HOST);
  socket.on('error', () => {});
  const closed = new Promise<void>((resolve) => {
    socket.once('close', () => resolve());
  });

  return { socket, closed };
};

describe('SshTunnelProvider with a dying SSH connection', () => {
  let provider: SshTunnelProvider;
  let sshServer: SshTestServer;
  let tunnel: SshTunnel;
  let localSocket: net.Socket;
  const uncaughtErrors: Error[] = [];
  const onUncaught = (error: Error) => uncaughtErrors.push(error);

  beforeEach(async () => {
    uncaughtErrors.length = 0;
    process.on('uncaughtException', onUncaught);

    provider = new SshTunnelProvider({
      getOrCreate: jest.fn().mockResolvedValue(new Settings()),
    } as unknown as SettingsRepository);
    sshServer = await startSshServer();
    tunnel = await provider.createTunnel(
      { host: LOCAL_HOST, port: faker.number.int({ min: 1024, max: 65535 }) },
      {
        host: LOCAL_HOST,
        port: sshServer.port,
        username: faker.internet.userName(),
        password: faker.internet.password(),
      } as SshOptions,
      mockSessionMetadata,
    );
  });

  afterEach(async () => {
    process.removeListener('uncaughtException', onUncaught);
    localSocket?.destroy();
    tunnel.close();
    await sshServer.close();
  });

  it('should close the local connection when the SSH connection ends while the channel is opening', async () => {
    const local = connectLocal(tunnel.serverAddress.port);
    localSocket = local.socket;
    const connection = await sshServer.channelRequested;

    connection.end();
    await local.closed;

    expect(uncaughtErrors).toEqual([]);
  });

  it('should close a new local connection when the SSH connection has already ended', async () => {
    const connection = await sshServer.connected;
    const sshClientClosed = once(tunnel['client'], 'close');
    connection.end();
    await sshClientClosed;

    const local = connectLocal(tunnel.serverAddress.port);
    localSocket = local.socket;
    await local.closed;

    expect(uncaughtErrors).toEqual([]);
  });
});
