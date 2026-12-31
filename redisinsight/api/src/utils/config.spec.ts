import { Config } from 'src/utils/config';
import { merge } from 'lodash';
import defaultConfig, { parseIntOrDefault } from '../../config/default';
import devConfig from '../../config/development';
import testConfig from '../../config/test';
import stageConfig from '../../config/staging';
import prodConfig from '../../config/production';
import stackConfig from '../../config/stack';

describe('Config util', () => {
  const OLD_ENV = process.env;

  describe('get', () => {
    beforeEach(() => {
      // Clears the cache
      jest.resetModules();
      // Make a copy
      process.env = { ...OLD_ENV };
    });

    afterAll(() => {
      // Restore old environment
      process.env = OLD_ENV;
    });

    it('should return dev server config', () => {
      process.env.NODE_ENV = 'development';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      const result = get('server') as Config['server'];

      expect(result).toEqual({
        ...defaultConfig.server,
        ...devConfig.server,
      });
    });

    it('should return test server config', () => {
      process.env.NODE_ENV = 'test';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      const result = get('server') as Config['server'];

      expect(result).toEqual({
        ...defaultConfig.server,
        ...testConfig.server,
      });
    });

    it('should return stack server config', () => {
      process.env.RI_BUILD_TYPE = 'REDIS_STACK';
      process.env.NODE_ENV = 'staging';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      const result = get('server') as Config['server'];

      expect(result).toEqual({
        ...defaultConfig.server,
        ...stageConfig.server,
        ...stackConfig.server,
        buildType: 'REDIS_STACK',
      });
    });

    it('should return stage server config', () => {
      process.env.NODE_ENV = 'staging';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      const result = get('server') as Config['server'];

      expect(result).toEqual({
        ...defaultConfig.server,
        ...stageConfig.server,
      });
    });

    it('should return prod server config', () => {
      process.env.NODE_ENV = 'production';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      const result = get('server') as Config['server'];

      expect(result).toEqual({
        ...defaultConfig.server,
        ...prodConfig.server,
      });
    });

    it('should return entire prod server config', () => {
      process.env.NODE_ENV = 'production';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      const result = get() as Config['server'];

      expect(result).toEqual(merge({ ...defaultConfig }, { ...prodConfig }));
    });
  });

  describe('parseIntOrDefault', () => {
    it('should parse a number', () => {
      expect(parseIntOrDefault('5000', 10)).toEqual(5000);
    });

    it('should keep an explicit 0', () => {
      expect(parseIntOrDefault('0', 10)).toEqual(0);
    });

    it('should fall back to the default for an invalid or missing value', () => {
      expect(parseIntOrDefault('abc', 10)).toEqual(10);
      expect(parseIntOrDefault('', 10)).toEqual(10);
      expect(parseIntOrDefault(undefined, 10)).toEqual(10);
    });
  });

  describe('ssh keepalive', () => {
    const getSshConfig = () => {
      // eslint-disable-next-line global-require
      const { get } = require('./config');
      return get('ssh') as Config['ssh'];
    };

    beforeEach(() => {
      jest.resetModules();
      process.env = { ...OLD_ENV, NODE_ENV: 'test' };
      delete process.env.RI_SSH_KEEPALIVE_INTERVAL;
      delete process.env.RI_SSH_KEEPALIVE_COUNT_MAX;
      delete process.env.RI_SSH_HOST_KEY_POLICY;
    });

    afterAll(() => {
      process.env = OLD_ENV;
    });

    it('should leave both values undefined when env is unset', () => {
      expect(getSshConfig()).toEqual({
        keepaliveInterval: undefined,
        keepaliveCountMax: undefined,
        hostKeyPolicy: 'accept-new',
      });
    });

    it.each([
      [undefined, 'accept-new'],
      ['strict', 'strict'],
      ['bogus', 'accept-new'],
    ])('should resolve host key policy %p to %p', (value, expected) => {
      if (value) {
        process.env.RI_SSH_HOST_KEY_POLICY = value;
      }

      expect(getSshConfig().hostKeyPolicy).toEqual(expected);
    });

    it('should use values from env', () => {
      process.env.RI_SSH_KEEPALIVE_INTERVAL = '15000';
      process.env.RI_SSH_KEEPALIVE_COUNT_MAX = '5';

      const config = getSshConfig();
      expect(config.keepaliveInterval).toEqual(15_000);
      expect(config.keepaliveCountMax).toEqual(5);
    });

    it('should keep an interval of 0 so env can turn keepalive off', () => {
      process.env.RI_SSH_KEEPALIVE_INTERVAL = '0';

      expect(getSshConfig().keepaliveInterval).toEqual(0);
    });

    it.each(['abc', '-5', ''])(
      'should treat an invalid interval "%s" as unset',
      (value) => {
        process.env.RI_SSH_KEEPALIVE_INTERVAL = value;

        expect(getSshConfig().keepaliveInterval).toBeUndefined();
      },
    );

    it('should treat an invalid count max as unset', () => {
      process.env.RI_SSH_KEEPALIVE_COUNT_MAX = 'abc';

      expect(getSshConfig().keepaliveCountMax).toBeUndefined();
    });

    it('should keep a set count max at 1 or more', () => {
      process.env.RI_SSH_KEEPALIVE_COUNT_MAX = '0';
      expect(getSshConfig().keepaliveCountMax).toEqual(1);

      jest.resetModules();
      process.env.RI_SSH_KEEPALIVE_COUNT_MAX = '-2';
      expect(getSshConfig().keepaliveCountMax).toEqual(1);
    });
  });

  describe('sockets path', () => {
    beforeEach(() => {
      jest.resetModules();
      process.env = { ...OLD_ENV, NODE_ENV: 'test' };
      delete process.env.RI_PROXY_PATH;
      delete process.env.RI_SOCKET_PROXY_PATH;
    });

    afterAll(() => {
      process.env = OLD_ENV;
    });

    it('should serve sockets from the root by default', () => {
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      expect((get('sockets') as Config['sockets']).path).toEqual('/socket.io');
    });

    it('should serve sockets under RI_PROXY_PATH', () => {
      process.env.RI_PROXY_PATH = '/redisinsight/';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      expect((get('sockets') as Config['sockets']).path).toEqual(
        '/redisinsight/socket.io',
      );
    });

    it('should serve sockets from the root when RI_SOCKET_PROXY_PATH is empty', () => {
      process.env.RI_PROXY_PATH = '/redisinsight/';
      process.env.RI_SOCKET_PROXY_PATH = '';
      // eslint-disable-next-line global-require
      const { get } = require('./config');

      expect((get('sockets') as Config['sockets']).path).toEqual('/socket.io');
    });
  });
});
