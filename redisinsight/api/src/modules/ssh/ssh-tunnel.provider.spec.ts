import { Test, TestingModule } from '@nestjs/testing';
import {
  mockDatabaseWithSshBasic,
  mockSessionMetadata,
  mockSettingsRepository,
  MockType,
} from 'src/__mocks__';
import { SettingsRepository } from 'src/modules/settings/repositories/settings.repository';
import { SshOptions } from 'src/modules/ssh/models/ssh-options';
import { Settings } from 'src/modules/settings/models/settings';
import { SshTunnelProvider } from 'src/modules/ssh/ssh-tunnel.provider';
import { EventEmitter } from 'events';
import { UnableToCreateTunnelException } from 'src/modules/ssh/exceptions';
import * as tunnelSsh from 'tunnel-ssh';

jest.mock('tunnel-ssh', () => ({
  ...(jest.requireActual('tunnel-ssh') as object),
}));

describe('SshTunnelProvider', () => {
  let service: SshTunnelProvider;
  let mockClient;
  let mockServer;
  let tunnelSshSpy;
  let settingsRepository: MockType<SettingsRepository>;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SshTunnelProvider,
        { provide: SettingsRepository, useFactory: mockSettingsRepository },
      ],
    }).compile();

    service = await module.get(SshTunnelProvider);
    settingsRepository = module.get(SettingsRepository);
    settingsRepository.getOrCreate.mockResolvedValue(new Settings());

    mockClient = new EventEmitter();
    mockClient.connect = jest.fn();
    mockServer = new EventEmitter();
    mockServer.listen = jest.fn(() => mockServer.emit('listening'));
    mockServer.address = jest
      .fn()
      .mockReturnValue({ address: '127.0.0.1', port: 50000 });
    tunnelSshSpy = jest.spyOn(tunnelSsh, 'createTunnel');
    tunnelSshSpy.mockImplementationOnce(() => [mockServer, mockClient]);
  });

  describe('createTunnel', () => {
    it('should create tunnel', (done) => {
      service
        .createTunnel(
          mockDatabaseWithSshBasic,
          mockDatabaseWithSshBasic.sshOptions,
          mockSessionMetadata,
        )
        .then((tnl) => {
          expect(tnl['client']).toEqual(mockClient);
          expect(tnl['server']).toEqual(mockServer);
          done();
        })
        .catch(done);
    });
    it('should pass keepalive options and keep user ssh options', async () => {
      await service.createTunnel(
        mockDatabaseWithSshBasic,
        mockDatabaseWithSshBasic.sshOptions,
        mockSessionMetadata,
      );

      expect(tunnelSsh.createTunnel).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        {
          keepaliveInterval: 0,
          keepaliveCountMax: 3,
          ...mockDatabaseWithSshBasic.sshOptions,
          hostVerifier: expect.any(Function),
        },
        expect.anything(),
      );
    });
    it('should pass the keepalive resolved from stored settings', async () => {
      settingsRepository.getOrCreate.mockResolvedValue(
        Object.assign(new Settings(), {
          data: {
            sshKeepalive: true,
            sshKeepaliveInterval: 10,
            sshKeepaliveCountMax: 2,
          },
        }),
      );

      await service.createTunnel(
        mockDatabaseWithSshBasic,
        mockDatabaseWithSshBasic.sshOptions,
        mockSessionMetadata,
      );

      expect(tunnelSsh.createTunnel).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        expect.objectContaining({
          keepaliveInterval: 10_000,
          keepaliveCountMax: 2,
        }),
        expect.anything(),
      );
    });
    it('should let connection ssh options override resolved keepalive', async () => {
      settingsRepository.getOrCreate.mockResolvedValue(
        Object.assign(new Settings(), { data: { sshKeepalive: true } }),
      );

      await service.createTunnel(
        mockDatabaseWithSshBasic,
        {
          ...mockDatabaseWithSshBasic.sshOptions,
          keepaliveInterval: 5_000,
        } as SshOptions,
        mockSessionMetadata,
      );

      expect(tunnelSsh.createTunnel).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        expect.objectContaining({ keepaliveInterval: 5_000 }),
        expect.anything(),
      );
    });
    it('should create the tunnel with keepalive off when settings cannot be read', async () => {
      settingsRepository.getOrCreate.mockRejectedValue(new Error('db'));

      await service.createTunnel(
        mockDatabaseWithSshBasic,
        mockDatabaseWithSshBasic.sshOptions,
        mockSessionMetadata,
      );

      expect(tunnelSsh.createTunnel).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        expect.objectContaining({ keepaliveInterval: 0 }),
        expect.anything(),
      );
    });
    it('should fail due to server init error', (done) => {
      tunnelSshSpy.mockReset().mockImplementationOnce(() => {
        throw new Error('bb');
      });

      service
        .createTunnel(
          mockDatabaseWithSshBasic,
          mockDatabaseWithSshBasic.sshOptions,
          mockSessionMetadata,
        )
        .catch((e) => {
          expect(e).toBeInstanceOf(UnableToCreateTunnelException);
          done();
        });
    });
    it('should fail with error but not with unable to get property from "undefined"', (done) => {
      tunnelSshSpy.mockReset().mockImplementationOnce(() => {
        throw new Error('bb');
      });

      service
        .createTunnel(undefined, undefined, mockSessionMetadata)
        .catch((e) => {
          expect(e).toBeInstanceOf(UnableToCreateTunnelException);
          done();
        });
    });
    it('should fail due to createServer failed, error "Cannot parse privateKey" message', (done) => {
      tunnelSshSpy.mockReset().mockImplementationOnce(() => {
        throw new Error('Cannot parse privateKey: due to some reason');
      });

      service
        .createTunnel(
          mockDatabaseWithSshBasic,
          mockDatabaseWithSshBasic.sshOptions,
          mockSessionMetadata,
        )
        .catch((e) => {
          expect(e).toBeInstanceOf(UnableToCreateTunnelException);
          expect(e.message).toEqual(
            'Unable to create tunnel. Cannot parse privateKey',
          );
          done();
        });
    });

    it('should fail due to createServer failed, error connect ECONNREFUSED', (done) => {
      const sshClientErrorMessage = 'connect ECONNREFUSED 127.0.0.1:22222';
      tunnelSshSpy.mockReset().mockImplementationOnce(() => {
        throw new Error(sshClientErrorMessage);
      });

      const sanitizedMessage = 'connect ECONNREFUSED';
      service
        .createTunnel(
          mockDatabaseWithSshBasic,
          mockDatabaseWithSshBasic.sshOptions,
          mockSessionMetadata,
        )
        .catch((e) => {
          expect(e).toBeInstanceOf(UnableToCreateTunnelException);
          expect(e.message).toEqual(
            `Unable to create tunnel. ${sanitizedMessage}`,
          );
          done();
        });
    });
  });
});
