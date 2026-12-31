import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { omit, get, update } from 'lodash';

import { classToClass } from 'src/utils';
import {
  mockDatabase,
  mockDatabaseAnalytics,
  mockDatabaseFactory,
  mockDatabaseInfoProvider,
  mockDatabaseRepository,
  mockCaCertificate,
  mockClientCertificate,
  MockType,
  mockRedisGeneralInfo,
  mockDatabaseWithTls,
  mockDatabaseWithTlsAuth,
  mockDatabaseWithSshPrivateKey,
  mockSentinelDatabaseWithTlsAuth,
  mockDatabaseWithCloudDetails,
  mockDatabaseWithProviderDetails,
  mockRedisClientFactory,
  mockRedisClientStorage,
  mockSessionMetadata,
  mockCredentialProvider,
} from 'src/__mocks__';
import { DatabaseAnalytics } from 'src/modules/database/database.analytics';
import { DatabaseService } from 'src/modules/database/database.service';
import { Database } from 'src/modules/database/models/database';
import { DatabaseRepository } from 'src/modules/database/repositories/database.repository';
import { DatabaseInfoProvider } from 'src/modules/database/providers/database-info.provider';
import { DatabaseFactory } from 'src/modules/database/providers/database.factory';
import { UpdateDatabaseDto } from 'src/modules/database/dto/update.database.dto';
import ERROR_MESSAGES from 'src/constants/error-messages';
import {
  Compressor,
  Environment,
  RedisConnectionFamily,
} from 'src/modules/database/entities/database.entity';
import { RedisClientFactory } from 'src/modules/redis/redis.client.factory';
import { RedisClientStorage } from 'src/modules/redis/redis.client.storage';
import {
  RedisConnectionSentinelMasterRequiredException,
  RedisConnectionUnavailableException,
} from 'src/modules/redis/exceptions/connection';
import { CredentialStrategyProvider } from 'src/modules/database/credentials/credential-strategy.provider';
import { ExportDatabase } from './models/export-database';

const updateDatabaseTests = [
  { input: {}, expected: 0 },
  { input: { name: 'new name' }, expected: 0 },
  { input: { port: 6379 }, expected: 1 },
  { input: { host: 'new host' }, expected: 1 },
  { input: { username: 'user' }, expected: 1 },
  { input: { password: 'pass' }, expected: 1 },
  { input: { ssh: true }, expected: 1 },
  { input: { sshOptions: { password: 'pass' } }, expected: 1 },
  { input: { sentinelMaster: 'master' }, expected: 1 },
  { input: { caCert: mockCaCertificate }, expected: 1 },
  { input: { clientCert: mockClientCertificate }, expected: 1 },
  { input: { connectionFamily: RedisConnectionFamily.IPv4 }, expected: 1 },
  { input: { compressor: Compressor.NONE }, expected: 0 },
  { input: { timeout: 45_000 }, expected: 0 },
  { input: { port: 6379, timeout: 45_000 }, expected: 1 },
];

describe('DatabaseService', () => {
  let service: DatabaseService;
  let databaseRepository: MockType<DatabaseRepository>;
  let databaseFactory: MockType<DatabaseFactory>;
  let redisClientFactory: MockType<RedisClientFactory>;
  let analytics: MockType<DatabaseAnalytics>;
  const exportSecurityFields: string[] = [
    'password',
    'clientCert.key',
    'sshOptions.password',
    'sshOptions.passphrase',
    'sshOptions.privateKey',
    'sentinelMaster.password',
  ];

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventEmitter2,
        DatabaseService,
        {
          provide: DatabaseRepository,
          useFactory: mockDatabaseRepository,
        },
        {
          provide: RedisClientFactory,
          useFactory: mockRedisClientFactory,
        },
        {
          provide: RedisClientStorage,
          useFactory: mockRedisClientStorage,
        },
        {
          provide: DatabaseInfoProvider,
          useFactory: mockDatabaseInfoProvider,
        },
        {
          provide: DatabaseFactory,
          useFactory: mockDatabaseFactory,
        },
        {
          provide: DatabaseAnalytics,
          useFactory: mockDatabaseAnalytics,
        },
        {
          provide: CredentialStrategyProvider,
          useFactory: mockCredentialProvider,
        },
      ],
    }).compile();

    service = await module.get(DatabaseService);
    databaseRepository = await module.get(DatabaseRepository);
    databaseFactory = await module.get(DatabaseFactory);
    redisClientFactory = await module.get(RedisClientFactory);
    analytics = await module.get(DatabaseAnalytics);
  });

  describe('exists', () => {
    it('should return true if database exists', async () => {
      expect(
        await service.exists(mockSessionMetadata, mockDatabase.id),
      ).toEqual(true);
    });
  });

  describe('list', () => {
    it('should return databases and send analytics event', async () => {
      databaseRepository.list.mockResolvedValue([mockDatabase, mockDatabase]);
      expect(await service.list(mockSessionMetadata)).toEqual([
        mockDatabase,
        mockDatabase,
      ]);
    });
    it('should throw InternalServerErrorException?', async () => {
      databaseRepository.list.mockRejectedValueOnce(new Error());
      await expect(service.list(mockSessionMetadata)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('get', () => {
    it('should return database by id', async () => {
      expect(await service.get(mockSessionMetadata, mockDatabase.id)).toEqual(
        mockDatabase,
      );
    });
    it('should throw NotFound if no database found', async () => {
      databaseRepository.get.mockResolvedValueOnce(null);
      await expect(
        service.get(mockSessionMetadata, mockDatabase.id),
      ).rejects.toThrow(NotFoundException);
    });
    it('should throw NotFound if no database id was provided', async () => {
      await expect(service.get(mockSessionMetadata, '')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create new database and send analytics event', async () => {
      expect(await service.create(mockSessionMetadata, mockDatabase)).toEqual(
        mockDatabase,
      );
      expect(analytics.sendInstanceAddedEvent).toHaveBeenCalledWith(
        mockSessionMetadata,
        mockDatabase,
        mockRedisGeneralInfo,
      );
      expect(analytics.sendInstanceAddFailedEvent).not.toHaveBeenCalled();
    });
    it('should persist a fingerprint learned during createDatabaseModel', async () => {
      const learned = 'SHA256:learned';
      databaseFactory.createDatabaseModel.mockImplementationOnce(
        async (_, database) => {
          database.sshOptions.hostKeyFingerprint = learned;
          return database;
        },
      );

      await service.create(mockSessionMetadata, {
        ...mockDatabaseWithSshPrivateKey,
        sshOptions: { ...mockDatabaseWithSshPrivateKey.sshOptions },
      });

      expect(databaseRepository.create).toHaveBeenCalledWith(
        mockSessionMetadata,
        expect.objectContaining({
          sshOptions: expect.objectContaining({ hostKeyFingerprint: learned }),
        }),
        false,
      );
    });
    it('should create new database with cloud details and send analytics event', async () => {
      databaseRepository.create.mockResolvedValueOnce(
        mockDatabaseWithCloudDetails,
      );
      expect(
        await service.create(mockSessionMetadata, mockDatabaseWithCloudDetails),
      ).toEqual(mockDatabaseWithCloudDetails);
      expect(analytics.sendInstanceAddedEvent).toHaveBeenCalledWith(
        mockSessionMetadata,
        mockDatabaseWithCloudDetails,
        mockRedisGeneralInfo,
      );
      expect(analytics.sendInstanceAddFailedEvent).not.toHaveBeenCalled();
    });
    it('should create new database with provider details', async () => {
      databaseRepository.create.mockResolvedValueOnce(
        mockDatabaseWithProviderDetails,
      );
      expect(
        await service.create(
          mockSessionMetadata,
          mockDatabaseWithProviderDetails,
        ),
      ).toEqual(mockDatabaseWithProviderDetails);
    });
    it('should not fail when collecting data for analytics event', async () => {
      redisClientFactory.createClient.mockRejectedValueOnce(new Error());
      expect(await service.create(mockSessionMetadata, mockDatabase)).toEqual(
        mockDatabase,
      );
      expect(analytics.sendInstanceAddedEvent).not.toHaveBeenCalled();
      expect(analytics.sendInstanceAddFailedEvent).not.toHaveBeenCalled();
    });
    it('should throw NotFound if no database?', async () => {
      databaseRepository.create.mockRejectedValueOnce(new NotFoundException());
      await expect(
        service.create(mockSessionMetadata, mockDatabase),
      ).rejects.toThrow(NotFoundException);
      expect(analytics.sendInstanceAddFailedEvent).toHaveBeenCalledWith(
        mockSessionMetadata,
        new NotFoundException(),
      );
    });
  });

  describe('update', () => {
    it('should update existing database and send analytics event', async () => {
      databaseRepository.update.mockReturnValue({
        ...mockDatabase,
        port: 6380,
        password: 'password',
      });

      expect(
        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, { password: 'password', port: 6380 }),
          true,
        ),
      ).toEqual({ ...mockDatabase, port: 6380, password: 'password' });
      expect(analytics.sendInstanceEditedEvent).toHaveBeenCalledWith(
        mockSessionMetadata,
        mockDatabase,
        { ...mockDatabase, port: 6380, password: 'password' },
        true,
      );
    });

    it('should update existing database with merged ssh options', async () => {
      databaseRepository.get.mockResolvedValueOnce(
        mockDatabaseWithSshPrivateKey,
      );

      await service.update(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          password: 'pass',
          sshOptions: { password: 'new password' },
        }),
        true,
      );
      expect(databaseFactory.createDatabaseModel).toBeCalledWith(
        mockSessionMetadata,
        {
          timeout: 30000,
          compressor: Compressor.NONE,
          environment: Environment.Unspecified,
          connectionFamily: RedisConnectionFamily.Auto,
          id: 'a77b23c1-7816-4ea4-b61f-d37795a0f805-db-id',
          name: 'database-name',
          host: '127.0.100.1',
          port: 6379,
          connectionType: 'STANDALONE',
          new: false,
          version: '7.0',
          ssh: true,
          keyNameFormat: 'Unicode',
          sshOptions: {
            id: 'a77b23c1-7816-4ea4-b61f-d37795a0f805-ssh-id',
            host: 'ssh.host.test',
            port: 22,
            username: 'ssh-username',
            password: 'new password',
            privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----\nssh-private-key',
            passphrase: 'ssh-passphrase',
          },
          password: 'pass',
        },
      );
    });

    describe('SSH host key', () => {
      const storedFingerprint = 'SHA256:stored';
      const sshDatabase = () =>
        classToClass(Database, {
          ...mockDatabaseWithSshPrivateKey,
          sshOptions: {
            ...mockDatabaseWithSshPrivateKey.sshOptions,
            hostKeyFingerprint: storedFingerprint,
          },
        });
      const updateWith = async (dto: object) => {
        databaseRepository.get.mockResolvedValueOnce(sshDatabase());
        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, dto),
          true,
        );
        return databaseFactory.createDatabaseModel.mock.calls[0][1].sshOptions
          .hostKeyFingerprint;
      };

      it('should clear the fingerprint when the SSH host changes', async () => {
        expect(await updateWith({ sshOptions: { host: 'other.host' } })).toBe(
          null,
        );
      });

      it('should clear the fingerprint when the SSH port changes', async () => {
        expect(await updateWith({ sshOptions: { port: 2222 } })).toBe(null);
      });

      it('should keep the fingerprint when only the SSH password changes', async () => {
        expect(await updateWith({ sshOptions: { password: 'new' } })).toBe(
          storedFingerprint,
        );
      });

      it('should clear the fingerprint when testing a connection with a new SSH host', async () => {
        databaseRepository.get.mockResolvedValueOnce(sshDatabase());

        await service.testConnection(
          mockSessionMetadata,
          classToClass(UpdateDatabaseDto, {
            sshOptions: { host: 'other.host' },
          }),
          mockDatabase.id,
        );

        expect(
          databaseFactory.createDatabaseModel.mock.calls[0][1].sshOptions
            .hostKeyFingerprint,
        ).toBe(null);
      });

      it('should clear the fingerprint when cloning with a new SSH host', async () => {
        databaseRepository.get.mockResolvedValueOnce(sshDatabase());

        await service.clone(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, {
            sshOptions: { host: 'other.host' },
          }),
        );

        expect(
          databaseFactory.createDatabaseModel.mock.calls[0][1].sshOptions
            .hostKeyFingerprint,
        ).toBe(null);
      });

      it('should drop hostKeyPrompt when the SSH endpoint is unchanged', async () => {
        databaseRepository.get.mockResolvedValueOnce(sshDatabase());

        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, {
            sshOptions: { password: 'new', hostKeyPrompt: true },
          }),
          true,
        );

        const model = databaseFactory.createDatabaseModel.mock.calls[0][1];
        expect(model.sshOptions).not.toHaveProperty('hostKeyPrompt');
        expect(model.sshOptions.hostKeyFingerprint).toBe(storedFingerprint);
      });

      it('should keep hostKeyPrompt when the SSH endpoint changes', async () => {
        databaseRepository.get.mockResolvedValueOnce(sshDatabase());

        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, {
            sshOptions: { host: 'other.host', hostKeyPrompt: true },
          }),
          true,
        );

        expect(
          databaseFactory.createDatabaseModel.mock.calls[0][1].sshOptions
            .hostKeyPrompt,
        ).toBe(true);
      });

      it('should keep an explicitly sent fingerprint with a new host', async () => {
        expect(
          await updateWith({
            sshOptions: {
              host: 'other.host',
              hostKeyFingerprint: 'SHA256:new',
            },
          }),
        ).toBe('SHA256:new');
      });
    });

    it('should update existing database with new ssh options', async () => {
      await service.update(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          ssh: true,
          sshOptions: {
            id: 'a77b23c1-7816-4ea4-b61f-d37795a0f805-ssh-id',
            host: 'ssh.host.test',
            port: 22,
            username: 'ssh-username',
            password: null,
            privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----\nssh-private-key',
            passphrase: 'ssh-passphrase',
          },
        }),
        true,
      );
      expect(databaseFactory.createDatabaseModel).toBeCalledWith(
        mockSessionMetadata,
        {
          timeout: 30000,
          compressor: Compressor.NONE,
          environment: Environment.Unspecified,
          connectionFamily: RedisConnectionFamily.Auto,
          name: 'database-name',
          id: 'a77b23c1-7816-4ea4-b61f-d37795a0f805-db-id',
          host: '127.0.100.1',
          port: 6380,
          password: 'password',
          connectionType: 'STANDALONE',
          new: false,
          version: '7.0',
          ssh: true,
          keyNameFormat: 'Unicode',
          sshOptions: {
            host: 'ssh.host.test',
            port: 22,
            username: 'ssh-username',
            password: null,
            privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----\nssh-private-key',
            passphrase: 'ssh-passphrase',
          },
        },
      );
    });

    describe('test connection', () => {
      test.each(updateDatabaseTests)('%j', async ({ input, expected }) => {
        databaseRepository.update.mockReturnValue(null);
        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          input as UpdateDatabaseDto,
          true,
        );
        expect(databaseFactory.createDatabaseModel).toBeCalledTimes(expected);
      });
    });
    it('should throw NotFound if no database?', async () => {
      databaseRepository.update.mockRejectedValueOnce(new NotFoundException());
      await expect(
        service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, { password: 'password' }),
          true,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    describe('managed databases endpoint guard', () => {
      it('should throw BadRequest when changing host of a cloud-managed database', async () => {
        databaseRepository.get.mockResolvedValueOnce(
          mockDatabaseWithCloudDetails,
        );

        await expect(
          service.update(
            mockSessionMetadata,
            mockDatabase.id,
            classToClass(UpdateDatabaseDto, { host: 'new-host' }),
            true,
          ),
        ).rejects.toThrow(
          new BadRequestException(
            ERROR_MESSAGES.HOST_PORT_NOT_EDITABLE_FOR_MANAGED_DATABASE,
          ),
        );
        expect(databaseRepository.update).not.toHaveBeenCalled();
      });

      it('should throw BadRequest when changing port of an Azure-managed database', async () => {
        databaseRepository.get.mockResolvedValueOnce(
          mockDatabaseWithProviderDetails,
        );

        await expect(
          service.update(
            mockSessionMetadata,
            mockDatabase.id,
            classToClass(UpdateDatabaseDto, { port: 6380 }),
            true,
          ),
        ).rejects.toThrow(
          new BadRequestException(
            ERROR_MESSAGES.HOST_PORT_NOT_EDITABLE_FOR_MANAGED_DATABASE,
          ),
        );
        expect(databaseRepository.update).not.toHaveBeenCalled();
      });

      it('should allow updating other fields of a managed database when the endpoint is unchanged', async () => {
        databaseRepository.get.mockResolvedValueOnce(
          mockDatabaseWithCloudDetails,
        );
        databaseRepository.update.mockReturnValue({
          ...mockDatabaseWithCloudDetails,
          name: 'new-name',
        });

        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, {
            name: 'new-name',
            host: mockDatabaseWithCloudDetails.host,
            port: mockDatabaseWithCloudDetails.port,
          }),
          true,
        );

        expect(databaseRepository.update).toHaveBeenCalled();
      });

      it('should allow changing host of a non-managed database', async () => {
        databaseRepository.update.mockReturnValue({
          ...mockDatabase,
          host: 'new-host',
        });

        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, { host: 'new-host' }),
          true,
        );

        expect(databaseRepository.update).toHaveBeenCalled();
      });
    });

    describe('endpoint name sync', () => {
      const HOST = '127.0.100.1';
      const PORT = 6379;

      // Fresh object per call: merge mutates the returned database, and the
      // shared mockDatabase can be mutated by other update tests.
      const defaultNamedDatabase = () => ({
        ...mockDatabase,
        host: HOST,
        port: PORT,
        name: `${HOST}:${PORT}`,
      });

      it('should sync the name to the new endpoint when the name was the default host:port', async () => {
        databaseRepository.get.mockResolvedValueOnce(defaultNamedDatabase());

        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, { host: 'new-host' }),
          true,
        );

        expect(databaseFactory.createDatabaseModel).toHaveBeenCalledWith(
          mockSessionMetadata,
          expect.objectContaining({
            host: 'new-host',
            name: `new-host:${PORT}`,
          }),
        );
      });

      it('should not override an explicit name provided in the update', async () => {
        databaseRepository.get.mockResolvedValueOnce(defaultNamedDatabase());

        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, {
            host: 'new-host',
            name: 'custom-name',
          }),
          true,
        );

        expect(databaseFactory.createDatabaseModel).toHaveBeenCalledWith(
          mockSessionMetadata,
          expect.objectContaining({ host: 'new-host', name: 'custom-name' }),
        );
      });

      it('should not change a custom name when the endpoint changes', async () => {
        databaseRepository.get.mockResolvedValueOnce({
          ...mockDatabase,
          host: HOST,
          port: PORT,
          name: 'my-custom-alias',
        });

        await service.update(
          mockSessionMetadata,
          mockDatabase.id,
          classToClass(UpdateDatabaseDto, { host: 'new-host' }),
          true,
        );

        expect(databaseFactory.createDatabaseModel).toHaveBeenCalledWith(
          mockSessionMetadata,
          expect.objectContaining({
            host: 'new-host',
            name: 'my-custom-alias',
          }),
        );
      });
    });
  });

  describe('test', () => {
    describe('new connection', () => {
      it('should successfully test valid connection config', async () => {
        expect(
          await service.testConnection(mockSessionMetadata, mockDatabase),
        ).toEqual(undefined);
      });
      it('should successfully test valid sentinel config (without sentinelMaster)', async () => {
        databaseFactory.createDatabaseModel.mockRejectedValueOnce(
          new RedisConnectionSentinelMasterRequiredException(),
        );
        expect(
          await service.testConnection(mockSessionMetadata, mockDatabase),
        ).toEqual(undefined);
      });
      it('should throw connection error', async () => {
        databaseFactory.createDatabaseModel.mockRejectedValueOnce(
          new RedisConnectionUnavailableException(),
        );

        await expect(
          service.testConnection(mockSessionMetadata, mockDatabase),
        ).rejects.toThrow(RedisConnectionUnavailableException);
      });
      it('should not call get database by id', async () => {
        const spy = jest.spyOn(service as any, 'get');

        await service.testConnection(mockSessionMetadata, mockDatabase);
        expect(spy).not.toBeCalled();
      });
    });

    it('should never write to the repository, even when an SSH host key is learned', async () => {
      databaseFactory.createDatabaseModel.mockImplementationOnce(
        async (_, database) => {
          database.sshOptions.hostKeyFingerprint = 'SHA256:learned';
          return database;
        },
      );

      await service.testConnection(
        mockSessionMetadata,
        classToClass(Database, mockDatabaseWithSshPrivateKey),
      );

      expect(databaseFactory.createDatabaseModel).toHaveBeenCalledTimes(1);
      expect(databaseRepository.create).not.toHaveBeenCalled();
      expect(databaseRepository.update).not.toHaveBeenCalled();
    });

    describe('exist connection', () => {
      it('should get database by id', async () => {
        const spy = jest
          .spyOn(service as any, 'get')
          .mockResolvedValueOnce(mockDatabase);

        await service.testConnection(
          mockSessionMetadata,
          classToClass(UpdateDatabaseDto, {}),
          mockDatabase.id,
        );

        expect(spy).toBeCalledWith(mockSessionMetadata, mockDatabase.id, false);
      });

      it('should test database connection with merged ssh options', async () => {
        databaseRepository.get.mockResolvedValueOnce(
          mockDatabaseWithSshPrivateKey,
        );

        await service.testConnection(
          mockSessionMetadata,
          classToClass(UpdateDatabaseDto, {
            password: 'pass',
            sshOptions: { passphrase: 'new passphrase' },
          }),
          mockDatabase.id,
        );
        expect(databaseFactory.createDatabaseModel).toBeCalledWith(
          mockSessionMetadata,
          {
            ...mockDatabaseWithSshPrivateKey,
            password: 'pass',
            sshOptions: {
              ...mockDatabaseWithSshPrivateKey.sshOptions,
              passphrase: 'new passphrase',
            },
          },
        );
      });

      it('should test connection with new tls', async () => {
        databaseRepository.get.mockResolvedValueOnce(mockDatabaseWithTlsAuth);

        await service.testConnection(
          mockSessionMetadata,
          classToClass(UpdateDatabaseDto, {
            compressor: Compressor.GZIP,
            tls: true,
            caCert: {
              name: 'name',
              certificate: '-----BEGIN CERTIFICATE-----\ncertificate',
            },
          }),
          mockDatabase.id,
        );
        expect(databaseFactory.createDatabaseModel).toBeCalledWith(
          mockSessionMetadata,
          {
            ...mockDatabaseWithTlsAuth,
            compressor: Compressor.GZIP,
            caCert: {
              certificate: '-----BEGIN CERTIFICATE-----\ncertificate',
              name: 'name',
            },
          },
        );
      });

      it('should test connection with exist tls', async () => {
        databaseRepository.get.mockResolvedValueOnce(mockDatabaseWithTlsAuth);

        await service.testConnection(
          mockSessionMetadata,
          classToClass(UpdateDatabaseDto, {
            compressor: Compressor.GZIP,
            tls: true,
            caCert: {
              id: 'new id',
            },
          }),
          mockDatabase.id,
        );
        expect(databaseFactory.createDatabaseModel).toBeCalledWith(
          mockSessionMetadata,
          {
            ...mockDatabaseWithTlsAuth,
            compressor: Compressor.GZIP,
            caCert: {
              id: 'new id',
            },
          },
        );
      });
    });
  });

  describe('delete', () => {
    it('should remove existing database', async () => {
      expect(
        await service.delete(mockSessionMetadata, mockDatabase.id),
      ).toEqual(undefined);
      expect(analytics.sendInstanceDeletedEvent).toHaveBeenCalledWith(
        mockSessionMetadata,
        mockDatabase,
      );
    });
    it('should throw NotFound if no database', async () => {
      databaseRepository.get.mockResolvedValueOnce(null);
      await expect(
        service.delete(mockSessionMetadata, mockDatabase.id),
      ).rejects.toThrow(NotFoundException);
    });
    it('should throw InternalServerErrorException? on any error during deletion', async () => {
      databaseRepository.delete.mockRejectedValueOnce(new NotFoundException());
      await expect(
        service.delete(mockSessionMetadata, mockDatabase.id),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('bulkDelete', () => {
    it('should remove multiple databases', async () => {
      expect(
        await service.bulkDelete(mockSessionMetadata, [mockDatabase.id]),
      ).toEqual({ affected: 1 });
    });
    it('should ignore errors and do not count affected', async () => {
      databaseRepository.delete.mockRejectedValueOnce(new NotFoundException());
      expect(
        await service.bulkDelete(mockSessionMetadata, [mockDatabase.id]),
      ).toEqual({ affected: 0 });
    });
  });

  describe('export', () => {
    it('should return multiple databases without Standalone secrets', async () => {
      databaseRepository.get.mockResolvedValueOnce(mockDatabaseWithTlsAuth);

      expect(
        await service.export(
          mockSessionMetadata,
          [mockDatabaseWithTlsAuth.id],
          false,
        ),
      ).toEqual([
        classToClass(ExportDatabase, omit(mockDatabaseWithTlsAuth, 'password')),
      ]);
    });

    it('should return multiple databases without SSH secrets', async () => {
      // remove SSH secrets
      const mockDatabaseWithSshPrivateKeyTemp = {
        ...mockDatabaseWithSshPrivateKey,
      };
      exportSecurityFields.forEach((field) => {
        if (get(mockDatabaseWithSshPrivateKeyTemp, field)) {
          update(mockDatabaseWithSshPrivateKeyTemp, field, () => undefined);
        }
      });

      databaseRepository.get.mockResolvedValueOnce(
        mockDatabaseWithSshPrivateKey,
      );
      expect(
        await service.export(
          mockSessionMetadata,
          [mockDatabaseWithSshPrivateKey.id],
          false,
        ),
      ).toEqual([
        classToClass(ExportDatabase, mockDatabaseWithSshPrivateKeyTemp),
      ]);
    });

    it('should export sshOptions.hostKeyFingerprint and never hostKeyPrompt', async () => {
      const hostKeyFingerprint = `SHA256:${'A'.repeat(43)}`;
      databaseRepository.get.mockResolvedValueOnce({
        ...mockDatabaseWithSshPrivateKey,
        sshOptions: {
          ...mockDatabaseWithSshPrivateKey.sshOptions,
          hostKeyFingerprint,
          hostKeyPrompt: true,
        },
      });

      const [exported] = await service.export(
        mockSessionMetadata,
        [mockDatabaseWithSshPrivateKey.id],
        false,
      );

      expect(exported.sshOptions?.hostKeyFingerprint).toEqual(
        hostKeyFingerprint,
      );
      expect(exported.sshOptions?.hostKeyPrompt).toBeUndefined();
    });

    it('should return multiple databases without Sentinel secrets', async () => {
      // remove secrets
      const mockSentinelDatabaseWithTlsAuthTemp = {
        ...mockSentinelDatabaseWithTlsAuth,
      };
      exportSecurityFields.forEach((field) => {
        if (get(mockSentinelDatabaseWithTlsAuthTemp, field)) {
          update(mockSentinelDatabaseWithTlsAuthTemp, field, () => null);
        }
      });

      databaseRepository.get.mockResolvedValue(mockSentinelDatabaseWithTlsAuth);

      expect(
        await service.export(
          mockSessionMetadata,
          [mockSentinelDatabaseWithTlsAuth.id],
          false,
        ),
      ).toEqual([
        classToClass(
          ExportDatabase,
          omit(mockSentinelDatabaseWithTlsAuthTemp, 'password'),
        ),
      ]);
    });

    it('should return multiple databases with secrets', async () => {
      // Standalone
      databaseRepository.get.mockResolvedValueOnce(mockDatabaseWithTls);
      expect(
        await service.export(
          mockSessionMetadata,
          [mockDatabaseWithTls.id],
          true,
        ),
      ).toEqual([classToClass(ExportDatabase, mockDatabaseWithTls)]);

      // SSH
      databaseRepository.get.mockResolvedValueOnce(
        mockDatabaseWithSshPrivateKey,
      );
      expect(
        await service.export(
          mockSessionMetadata,
          [mockDatabaseWithSshPrivateKey.id],
          true,
        ),
      ).toEqual([classToClass(ExportDatabase, mockDatabaseWithSshPrivateKey)]);

      // Sentinel
      databaseRepository.get.mockResolvedValueOnce(
        mockSentinelDatabaseWithTlsAuth,
      );
      expect(
        await service.export(
          mockSessionMetadata,
          [mockSentinelDatabaseWithTlsAuth.id],
          true,
        ),
      ).toEqual([
        classToClass(ExportDatabase, mockSentinelDatabaseWithTlsAuth),
      ]);
    });

    it('should ignore errors', async () => {
      databaseRepository.get.mockRejectedValueOnce(new NotFoundException());
      expect(
        await service.export(mockSessionMetadata, [mockDatabase.id]),
      ).toEqual([]);
    });

    it('should throw NotFoundException', async () => {
      await expect(service.export(mockSessionMetadata, [])).rejects.toThrow(
        NotFoundException,
      );
      try {
        await service.export(mockSessionMetadata, []);
        fail();
      } catch (err) {
        expect(err).toBeInstanceOf(NotFoundException);
        expect(err.message).toEqual(
          ERROR_MESSAGES.INVALID_DATABASE_INSTANCE_ID,
        );
      }
    });

    it('should return Azure Entra ID database without credentials and with providerDetails (withSecrets = false)', async () => {
      databaseRepository.get.mockResolvedValueOnce(
        mockDatabaseWithProviderDetails,
      );

      const result = await service.export(
        mockSessionMetadata,
        [mockDatabaseWithProviderDetails.id],
        false,
      );

      expect(result).toHaveLength(1);
      // Should strip username and password for Azure Entra ID databases
      expect(result[0].username).toBeUndefined();
      expect(result[0].password).toBeUndefined();
      // Should include providerDetails
      expect(result[0].providerDetails).toEqual(
        mockDatabaseWithProviderDetails.providerDetails,
      );
    });

    it('should return Azure Entra ID database without credentials even when withSecrets is true', async () => {
      databaseRepository.get.mockResolvedValueOnce(
        mockDatabaseWithProviderDetails,
      );

      const result = await service.export(
        mockSessionMetadata,
        [mockDatabaseWithProviderDetails.id],
        true,
      );

      expect(result).toHaveLength(1);
      // Credentials should always be stripped for Azure Entra ID
      expect(result[0].username).toBeUndefined();
      expect(result[0].password).toBeUndefined();
      // Should include providerDetails
      expect(result[0].providerDetails).toEqual(
        mockDatabaseWithProviderDetails.providerDetails,
      );
    });
  });

  describe('clone', () => {
    it('should create new database', async () => {
      const spy = jest.spyOn(service as any, 'create');
      await service.clone(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          username: 'new-name',
          timeout: 40_000,
        }),
      );
      expect(spy).toBeCalledWith(
        mockSessionMetadata,
        omit({ ...mockDatabase, username: 'new-name', timeout: 40_000 }, [
          'sshOptions.id',
        ]),
      );
      expect(databaseRepository.get).toHaveBeenCalledWith(
        mockSessionMetadata,
        mockDatabase.id,
        false,
        ['id', 'sshOptions.id', 'createdAt'],
      );
    });

    it('should create new database that was created by discovery process without pre setup flag', async () => {
      databaseRepository.get.mockResolvedValueOnce({
        ...mockDatabase,
        isPreSetup: true,
      });

      const spy = jest.spyOn(service as any, 'create');
      await service.clone(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          username: 'new-name',
          timeout: 40_000,
        }),
      );
      expect(spy).toBeCalledWith(
        mockSessionMetadata,
        omit(
          {
            ...mockDatabase,
            username: 'new-name',
            timeout: 40_000,
            isPreSetup: false,
          },
          ['sshOptions.id'],
        ),
      );
      expect(databaseRepository.get).toHaveBeenCalledWith(
        mockSessionMetadata,
        mockDatabase.id,
        false,
        ['id', 'sshOptions.id', 'createdAt'],
      );
    });

    it('should create new database with merged ssh options', async () => {
      databaseRepository.get.mockResolvedValueOnce(
        mockDatabaseWithSshPrivateKey,
      );

      await service.clone(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          password: 'pass',
          sshOptions: {
            password: 'new password',
            passphrase: null,
            privateKey: null,
          },
        }),
      );
      expect(databaseFactory.createDatabaseModel).toBeCalledWith(
        mockSessionMetadata,
        {
          ...omit(mockDatabaseWithSshPrivateKey),
          password: 'pass',
          sshOptions: {
            ...mockDatabaseWithSshPrivateKey.sshOptions,
            password: 'new password',
            passphrase: null,
            privateKey: null,
          },
        },
        {},
      );
    });

    it('should update existing database with new ssh options', async () => {
      databaseRepository.get.mockResolvedValue(mockDatabase);

      await service.clone(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          ssh: true,
          sshOptions: {
            host: 'ssh.host.test',
            port: 22,
            username: 'ssh-username',
            password: null,
            privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----\nssh-private-key',
            passphrase: 'ssh-passphrase',
          },
        }),
      );
      expect(databaseFactory.createDatabaseModel).toBeCalledWith(
        mockSessionMetadata,
        {
          ...mockDatabase,
          ssh: true,
          sshOptions: {
            host: 'ssh.host.test',
            port: 22,
            username: 'ssh-username',
            password: null,
            privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----\nssh-private-key',
            passphrase: 'ssh-passphrase',
          },
        },
        {},
      );
    });

    it('should create new database with new tls', async () => {
      databaseRepository.get.mockResolvedValueOnce(mockDatabaseWithTlsAuth);

      await service.clone(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          compressor: Compressor.GZIP,
          tls: true,
          caCert: {
            name: 'name',
            certificate: '-----BEGIN CERTIFICATE-----\ncertificate',
          },
        }),
      );
      expect(databaseFactory.createDatabaseModel).toBeCalledWith(
        mockSessionMetadata,
        {
          ...mockDatabaseWithTlsAuth,
          compressor: Compressor.GZIP,
          caCert: {
            certificate: '-----BEGIN CERTIFICATE-----\ncertificate',
            name: 'name',
          },
        },
        {},
      );
    });

    it('should create new database with exist tls', async () => {
      databaseRepository.get.mockResolvedValueOnce(mockDatabaseWithTlsAuth);

      await service.clone(
        mockSessionMetadata,
        mockDatabase.id,
        classToClass(UpdateDatabaseDto, {
          compressor: Compressor.GZIP,
          tls: true,
          caCert: {
            id: 'new id',
          },
        }),
      );
      expect(databaseFactory.createDatabaseModel).toBeCalledWith(
        mockSessionMetadata,
        {
          ...mockDatabaseWithTlsAuth,
          compressor: Compressor.GZIP,
          caCert: {
            id: 'new id',
          },
        },
        {},
      );
    });

    describe('create database model', () => {
      test.each(updateDatabaseTests)('%j', async ({ input, expected }) => {
        const spy = jest.spyOn(service as any, 'create');

        databaseRepository.update.mockReturnValue(null);
        await service.clone(
          mockSessionMetadata,
          mockDatabase.id,
          input as UpdateDatabaseDto,
        );
        expect(spy).toBeCalledTimes(expected);
        expect(analytics.sendInstanceAddedEvent).toBeCalled();
      });
    });
  });
});
