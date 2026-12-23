import { EventEmitter } from 'events';
import { Logger } from '@nestjs/common';
import { faker } from '@faker-js/faker';
import { CloudAuthService } from '../cloud-auth.service';
import { TcpCloudAuthStrategy } from './tcp-cloud.auth.strategy';

type ConnectionHandler = (socket: unknown) => void;

let connectionHandler: ConnectionHandler;

jest.mock('net', () => ({
  createServer: jest.fn((handler: ConnectionHandler) => {
    connectionHandler = handler;
    return { listen: jest.fn(), on: jest.fn() };
  }),
}));

const mockCloudAuthService = {
  getAuthorizationUrl: jest.fn(),
  handleCallback: jest.fn(),
};

const createSocket = () =>
  Object.assign(new EventEmitter(), {
    setEncoding: jest.fn(),
    write: jest.fn(),
    end: jest.fn(),
  });

describe('TcpCloudAuthStrategy', () => {
  const secrets = {
    code: faker.string.alphanumeric(24),
    state: faker.string.alphanumeric(24),
    url: `https://auth.example.com/authorize?state=${faker.string.alphanumeric(24)}`,
  };

  let loggerSpies: jest.SpyInstance[];

  const sendRequest = async (action: string, options: object) => {
    const socket = createSocket();
    connectionHandler(socket);
    socket.emit('data', JSON.stringify({ action, options }));
    await new Promise(process.nextTick);
    return socket;
  };

  const loggedText = () =>
    JSON.stringify(loggerSpies.flatMap((spy) => spy.mock.calls));

  beforeEach(() => {
    jest.clearAllMocks();
    loggerSpies = (['log', 'debug', 'error', 'warn', 'verbose'] as const).map(
      (method) => jest.spyOn(Logger.prototype, method).mockImplementation(),
    );
    new TcpCloudAuthStrategy(
      mockCloudAuthService as unknown as CloudAuthService,
    );
  });

  afterEach(() => {
    loggerSpies.forEach((spy) => spy.mockRestore());
  });

  it('does not log the OAuth callback code or state', async () => {
    mockCloudAuthService.handleCallback.mockResolvedValue({});

    const socket = await sendRequest('handleCallback', {
      query: { code: secrets.code, state: secrets.state },
    });

    expect(mockCloudAuthService.handleCallback).toHaveBeenCalledWith({
      code: secrets.code,
      state: secrets.state,
    });
    expect(socket.write).toHaveBeenCalledTimes(1);
    expect(loggedText()).not.toContain(secrets.code);
    expect(loggedText()).not.toContain(secrets.state);
  });

  it('does not log the generated authorization url', async () => {
    mockCloudAuthService.getAuthorizationUrl.mockResolvedValue(secrets.url);

    const socket = await sendRequest('getAuthUrl', {
      sessionMetadata: {},
      authOptions: {},
    });

    expect(socket.write).toHaveBeenCalledWith(
      JSON.stringify({ success: true, url: secrets.url }),
    );
    expect(loggedText()).not.toContain(secrets.url);
  });

  it('does not log the callback query when handling fails', async () => {
    mockCloudAuthService.handleCallback.mockRejectedValue(new Error('failed'));

    await sendRequest('handleCallback', {
      query: { code: secrets.code, state: secrets.state },
    });

    expect(loggedText()).not.toContain(secrets.code);
    expect(loggedText()).not.toContain(secrets.state);
  });
});
