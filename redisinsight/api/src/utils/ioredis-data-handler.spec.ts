import { EventEmitter } from 'events';
import DataHandler from 'ioredis/built/DataHandler';

const NESTING_DEPTH = 200_000;

const getRedisMock = () => ({
  stream: new EventEmitter(),
  condition: { subscriber: false },
  commandQueue: { peekFront: jest.fn(), shift: jest.fn() },
  recoverFromFatalError: jest.fn(),
});

describe('ioredis DataHandler patch', () => {
  let redis: ReturnType<typeof getRedisMock>;

  beforeEach(() => {
    redis = getRedisMock();
    // eslint-disable-next-line no-new
    new DataHandler(redis as any, { stringNumbers: false });
  });

  it('should report a fatal error instead of throwing on deeply nested replies', () => {
    const hostileReply = Buffer.from('*1\r\n'.repeat(NESTING_DEPTH));

    expect(() => redis.stream.emit('data', hostileReply)).not.toThrow();
    expect(redis.recoverFromFatalError).toHaveBeenCalledTimes(1);
    expect(redis.recoverFromFatalError.mock.calls[0][0].name).toBe(
      'RangeError',
    );
  });

  it('should resolve the pending command for a regular reply', () => {
    const resolve = jest.fn();
    redis.commandQueue.shift.mockReturnValueOnce({
      command: { name: 'ping', args: [], resolve },
      select: 0,
    });

    redis.stream.emit('data', Buffer.from('+OK\r\n'));

    expect(resolve).toHaveBeenCalledWith(Buffer.from('OK'));
    expect(redis.recoverFromFatalError).not.toHaveBeenCalled();
  });
});
