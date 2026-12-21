import { test as base } from 'e2eSrc/fixtures/base';
import { standaloneConfig } from 'e2eSrc/config/databases/standalone';
import { ApiHelper } from 'e2eSrc/helpers';
import { DatabaseInstance } from 'e2eSrc/types';
import { ScreenContext } from './screens';

export const THEMES = ['LIGHT', 'DARK'] as const;
export type VisualTheme = (typeof THEMES)[number];

const KEY_PREFIX = 'test-visual-';
export const VISUAL_DB_NAME = 'test-visual-db';
export const VISUAL_INDEX_NAME = 'test-visual-idx';
const DOC_PREFIX = `${KEY_PREFIX}doc:`;
// Fixed id so the stream renders the same on every run.
const STREAM_ENTRY_ID = '1700000000000-0';

/** Seeds one database with a fixed set of keys of each common type. */
export const seedDatabase = async (apiHelper: ApiHelper): Promise<DatabaseInstance> => {
  const database = await apiHelper.createDatabase({
    name: VISUAL_DB_NAME,
    host: standaloneConfig.host,
    port: standaloneConfig.port,
  });
  await apiHelper.createStringKey(database.id, `${KEY_PREFIX}string`, 'hello');
  await apiHelper.createHashKey(database.id, `${KEY_PREFIX}hash`, [
    { field: 'field1', value: 'value1' },
    { field: 'field2', value: 'value2' },
  ]);
  await apiHelper.createListKey(database.id, `${KEY_PREFIX}list`, ['a', 'b', 'c']);
  await apiHelper.createSetKey(database.id, `${KEY_PREFIX}set`, ['x', 'y', 'z']);
  await apiHelper.createZSetKey(database.id, `${KEY_PREFIX}zset`, [
    { member: 'alpha', score: '1' },
    { member: 'beta', score: '2' },
    { member: 'gamma', score: '3' },
  ]);
  await apiHelper.createStreamKey(
    database.id,
    `${KEY_PREFIX}stream`,
    [
      { field: 'sensor', value: 'temp' },
      { field: 'value', value: '21' },
    ],
    STREAM_ENTRY_ID,
  );
  await apiHelper.createJsonKey(
    database.id,
    `${KEY_PREFIX}json`,
    JSON.stringify({ name: 'Redis', tags: ['db', 'cache'], nested: { count: 1 } }),
  );
  await seedSearchIndex(apiHelper, database.id);
  // Seeding sends commands through the workbench API, which records them as history.
  await apiHelper.deleteCommandExecutions(database.id, 'WORKBENCH');
  return database;
};

/** Documents and an index for the vector-search screens. Needs the search module. */
const seedSearchIndex = async (apiHelper: ApiHelper, databaseId: string): Promise<void> => {
  const docs = [
    { id: 1, title: 'red running shoes', price: '59' },
    { id: 2, title: 'blue rain jacket', price: '120' },
    { id: 3, title: 'green hiking backpack', price: '85' },
  ];
  for (const doc of docs) {
    await apiHelper.createHashKey(databaseId, `${DOC_PREFIX}${doc.id}`, [
      { field: 'title', value: doc.title },
      { field: 'price', value: doc.price },
    ]);
  }
  await apiHelper.createIndex(databaseId, VISUAL_INDEX_NAME, DOC_PREFIX, [
    { name: 'title', type: 'text' },
    { name: 'price', type: 'numeric' },
  ]);
};

export const cleanupDatabase = async (apiHelper: ApiHelper, databaseId: string): Promise<void> => {
  await apiHelper.deleteIndex(databaseId, VISUAL_INDEX_NAME);
  await apiHelper.deleteKeysByPattern(databaseId, `${KEY_PREFIX}*`);
  await apiHelper.deleteDatabase(databaseId);
};

export const test = base.extend<{ screenContext: (databaseId: string) => ScreenContext }>({
  screenContext: async (
    { page, apiHelper, databasesPage, browserPage, workbenchPage, pubSubPage, settingsPage },
    use,
  ) => {
    await use((databaseId) => ({
      page,
      apiHelper,
      databaseId,
      databasesPage,
      browserPage,
      workbenchPage,
      pubSubPage,
      settingsPage,
    }));
  },
});

export { expect } from '@playwright/test';
