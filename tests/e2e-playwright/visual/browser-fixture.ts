import { standaloneConfig } from 'e2eSrc/config/databases/standalone';
import { ApiHelper } from 'e2eSrc/helpers';
import { DatabaseInstance } from 'e2eSrc/types';
import { runCommands } from './resp';

export const BROWSER_DB_NAME = 'test-visual-browser-db';
/** Own logical database, so the keys never mix with the ones the other screens seed. */
export const BROWSER_DB_INDEX = 1;

type Command = (string | number)[];

const WORDS = [
  'redis',
  'cache',
  'stream',
  'session',
  'queue',
  'index',
  'vector',
  'search',
  'cluster',
  'replica',
  'memory',
  'latency',
  'command',
  'module',
  'script',
  'pipeline',
  'token',
  'profile',
  'order',
  'invoice',
];

/** Deterministic text of `count` words, so values are the same on every run. */
export const words = (count: number, offset = 0): string =>
  Array.from({ length: count }, (_, i) => WORDS[(i * 7 + offset + (i % 3)) % WORDS.length]).join(' ');

const pad = (n: number, width = 3): string => String(n).padStart(width, '0');

const range = (count: number): number[] => Array.from({ length: count }, (_, i) => i + 1);

/** Names the screens refer to. */
export const KEYS = {
  strShort: 'str:short',
  strLong: 'str:long',
  strMultiline: 'str:multiline',
  strJson: 'str:json-text',
  strUnicode: 'str:unicode',
  strBinary: 'str:binary',
  strNumber: 'str:number',
  strTtl: 'str:with-ttl',
  hashSmall: 'hash:small',
  hashLarge: 'hash:large',
  listSmall: 'list:small',
  listLarge: 'list:large',
  setSmall: 'set:small',
  setLarge: 'set:large',
  zsetSmall: 'zset:small',
  zsetLarge: 'zset:large',
  jsonSmall: 'json:small',
  jsonNested: 'json:nested',
  jsonLarge: 'json:large',
  streamEvents: 'stream:events',
  streamEmptyGroups: 'stream:no-groups',
  vectorSet: 'vset:products',
  longName: 'a:very:long:key:name:that:keeps:going:and:going:until:the:list:column:has:to:truncate:it:with:an:ellipsis',
  unicodeName: '日本語:キー:テスト',
  emojiName: 'emoji:🚀:launch',
  cyrillicName: 'ключ:кириллица',
  spacesName: 'key with spaces',
  removable: 'tmp:removable',
  renamable: 'tmp:renamable',
  expiring: 'tmp:expiring',
} as const;

const treeKeys = (): Command[] => {
  const commands: Command[] = [];
  for (const id of range(40)) {
    commands.push([
      'HSET',
      `user:${pad(id)}:profile`,
      'name',
      `User ${id}`,
      'plan',
      id % 3 === 0 ? 'pro' : 'free',
      'visits',
      id * 11,
    ]);
    commands.push(['SET', `user:${pad(id)}:email`, `user${id}@example.com`]);
  }
  for (const page of [
    'home',
    'pricing',
    'docs',
    'blog',
    'about',
    'contact',
    'login',
    'signup',
    'status',
    'changelog',
  ]) {
    commands.push(['SET', `cache:page:${page}`, `<html>${words(12, page.length)}</html>`]);
    commands.push(['SET', `cache:api:${page}`, JSON.stringify({ page, ok: true })]);
  }
  for (const id of range(30)) commands.push(['SADD', `tags:post:${pad(id)}`, 'redis', 'cache', words(1, id)]);
  for (const queue of ['high', 'default', 'low', 'failed']) {
    commands.push(['RPUSH', `queue:jobs:${queue}`, ...range(5 + queue.length).map((n) => `job-${queue}-${n}`)]);
  }
  for (const board of ['daily', 'weekly', 'alltime']) {
    commands.push(['ZADD', `leaderboard:${board}`, 120, 'alice', 95, 'bob', 87.5, 'carol', 40, 'dave']);
  }
  for (const id of range(40)) commands.push(['SET', `metrics:cpu:${pad(id)}`, String(id * 3 + 10)]);
  return commands;
};

const stringKeys = (): Command[] => [
  ['SET', KEYS.strShort, 'hello'],
  ['SET', KEYS.strLong, Array.from({ length: 120 }, (_, i) => words(14, i)).join('\n')],
  ['SET', KEYS.strMultiline, ['first line', 'second line', '', '    indented line', 'last line'].join('\n')],
  [
    'SET',
    KEYS.strJson,
    JSON.stringify({ id: 42, name: 'Redis', tags: ['db', 'cache'], nested: { ok: true, ratio: 0.5 } }),
  ],
  ['SET', KEYS.strUnicode, 'Zażółć gęślą jaźń - 日本語のテキスト - Привет, мир - 🚀✨'],
  ['SET', KEYS.strBinary, Buffer.from(Array.from({ length: 64 }, (_, i) => (i * 37) % 256)).toString('latin1')],
  ['SET', KEYS.strNumber, '1234567890'],
  ['SET', KEYS.strTtl, 'expires in a year', 'EX', 31536000],
];

const hashKeys = (): Command[] => [
  ['HSET', KEYS.hashSmall, 'name', 'Redis', 'type', 'database', 'port', 6379],
  [
    'HSET',
    KEYS.hashLarge,
    ...range(150).flatMap((i) => [`field-${pad(i)}`, i % 10 === 0 ? words(25, i) : `value ${i}`]),
  ],
];

const listKeys = (): Command[] => [
  ['RPUSH', KEYS.listSmall, 'alpha', 'beta', 'gamma'],
  ['RPUSH', KEYS.listLarge, ...range(400).map((i) => (i % 25 === 0 ? words(18, i) : `item ${pad(i)}`))],
];

const setKeys = (): Command[] => [
  ['SADD', KEYS.setSmall, 'red', 'green', 'blue'],
  ['SADD', KEYS.setLarge, ...range(250).map((i) => `member-${pad(i)}`)],
];

const zsetKeys = (): Command[] => [
  ['ZADD', KEYS.zsetSmall, 1, 'one', 2, 'two', 3.5, 'three'],
  ['ZADD', KEYS.zsetLarge, ...range(250).flatMap((i) => [i % 7 === 0 ? -i : i * 1.25, `player-${pad(i)}`])],
];

const jsonKeys = (): Command[] => [
  ['JSON.SET', KEYS.jsonSmall, '$', JSON.stringify({ name: 'Redis', stars: 70000 })],
  [
    'JSON.SET',
    KEYS.jsonNested,
    '$',
    JSON.stringify({
      id: 1,
      active: true,
      owner: { name: 'Ada', emails: ['ada@example.com', 'a@example.org'], address: { city: 'London', zip: null } },
      items: [
        { sku: 'A-1', qty: 2, price: 9.99 },
        { sku: 'B-2', qty: 1, price: 24.5 },
      ],
      notes: words(20),
    }),
  ],
  [
    'JSON.SET',
    KEYS.jsonLarge,
    '$',
    JSON.stringify(
      range(120).map((i) => ({ id: i, name: `item-${i}`, tags: ['a', 'b'], score: i / 4, ok: i % 2 === 0 })),
    ),
  ],
];

const streamKeys = (): Command[] => {
  const adds: Command[] = range(60).map((i) => [
    'XADD',
    KEYS.streamEvents,
    `1700000${pad(i, 6)}-0`,
    'sensor',
    `s-${i % 5}`,
    'value',
    String(20 + (i % 9)),
    'level',
    i % 7 === 0 ? 'warn' : 'info',
  ]);
  return [
    ...adds,
    ['XGROUP', 'CREATE', KEYS.streamEvents, 'workers', '0'],
    ['XGROUP', 'CREATE', KEYS.streamEvents, 'auditors', '$'],
    ['XREADGROUP', 'GROUP', 'workers', 'consumer-1', 'COUNT', 8, 'STREAMS', KEYS.streamEvents, '>'],
    ['XREADGROUP', 'GROUP', 'workers', 'consumer-2', 'COUNT', 5, 'STREAMS', KEYS.streamEvents, '>'],
    ['XACK', KEYS.streamEvents, 'workers', '1700000000001-0', '1700000000002-0'],
    ['XADD', KEYS.streamEmptyGroups, '1700000000000-0', 'only', 'entry'],
  ];
};

const vectorSetKeys = (): Command[] =>
  ['shoes', 'jacket', 'backpack', 'tent', 'boots', 'gloves'].map((name, i) => [
    'VADD',
    KEYS.vectorSet,
    'VALUES',
    3,
    (i + 1) / 10,
    ((i * 3) % 7) / 10,
    ((i * 5) % 9) / 10,
    name,
  ]);

const nameKeys = (): Command[] => [
  ['SET', KEYS.longName, 'value of a key with a very long name'],
  ['SET', KEYS.unicodeName, 'unicode name'],
  ['SET', KEYS.emojiName, 'emoji name'],
  ['SET', KEYS.cyrillicName, 'cyrillic name'],
  ['SET', KEYS.spacesName, 'name with spaces'],
  ['SET', KEYS.removable, 'delete me'],
  ['SET', KEYS.renamable, 'rename me'],
  ['SET', KEYS.expiring, 'ttl value', 'EX', 31536000],
];

/** The Redis commands that fill the browser database. Same data on every run. */
export const browserSeedCommands = (): Command[] => [
  ['FLUSHDB'],
  ...treeKeys(),
  ...stringKeys(),
  ...hashKeys(),
  ...listKeys(),
  ...setKeys(),
  ...zsetKeys(),
  ...jsonKeys(),
  ...streamKeys(),
  ...vectorSetKeys(),
  ...nameKeys(),
];

/** Seeds a database with enough keys of every type and size to scroll, filter and page through. */
export const seedBrowserDatabase = async (apiHelper: ApiHelper): Promise<DatabaseInstance> => {
  const database = await apiHelper.createDatabase({
    name: BROWSER_DB_NAME,
    host: standaloneConfig.host,
    port: standaloneConfig.port,
    db: BROWSER_DB_INDEX,
  });
  await runCommands(standaloneConfig.host, standaloneConfig.port, BROWSER_DB_INDEX, browserSeedCommands());
  return database;
};

export const cleanupBrowserDatabase = async (apiHelper: ApiHelper, databaseId: string): Promise<void> => {
  await runCommands(standaloneConfig.host, standaloneConfig.port, BROWSER_DB_INDEX, [['FLUSHDB']]);
  await apiHelper.deleteDatabase(databaseId);
};

/** Restores the seed after a screen changed data (delete, edit, rename). */
export const reseedBrowserDatabase = (): Promise<void> =>
  runCommands(standaloneConfig.host, standaloneConfig.port, BROWSER_DB_INDEX, browserSeedCommands());
