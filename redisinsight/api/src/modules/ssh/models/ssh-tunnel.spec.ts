import { EventEmitter } from 'events';
import { createServer, Server } from 'net';
import { SshTunnel, SshTunnelClient } from 'src/modules/ssh/models/ssh-tunnel';

const listen = (server: Server) =>
  new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

describe('SshTunnel', () => {
  let server: Server;
  let client: EventEmitter;
  let tunnel: SshTunnel;

  beforeEach(async () => {
    server = createServer();
    await listen(server);
    client = new EventEmitter();
    tunnel = new SshTunnel(server, client as unknown as SshTunnelClient, {
      targetHost: 'localhost',
      targetPort: 6379,
    });
  });

  afterEach(() => {
    if (server.listening) {
      server.close();
    }
  });

  it('should expose the local server address', () => {
    expect(tunnel.serverAddress).toEqual({
      host: '127.0.0.1',
      port: (server.address() as { port: number }).port,
    });
  });

  it('should close the local server when the ssh client closes', () => {
    client.emit('close');

    expect(server.listening).toEqual(false);
    expect(() => tunnel.close()).not.toThrow();
  });

  it('should close the local server when the ssh client emits an error', () => {
    expect(() =>
      client.emit('error', new Error('Keepalive timeout')),
    ).not.toThrow();

    expect(server.listening).toEqual(false);
    expect(() => tunnel.close()).not.toThrow();
  });
});
