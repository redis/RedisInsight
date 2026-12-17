import { test as base } from 'e2eSrc/fixtures/base';
import { standaloneConfig } from 'e2eSrc/config/databases/standalone';
import { ApiHelper } from 'e2eSrc/helpers';
import { DatabaseInstance } from 'e2eSrc/types';
import { ScreenContext } from './screens';

export const THEMES = ['LIGHT', 'DARK'] as const;
export type VisualTheme = (typeof THEMES)[number];

const KEY_PREFIX = 'test-visual-';
export const VISUAL_DB_NAME = 'test-visual-db';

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
  return database;
};

export const cleanupDatabase = async (apiHelper: ApiHelper, databaseId: string): Promise<void> => {
  await apiHelper.deleteKeysByPattern(databaseId, `${KEY_PREFIX}*`);
  await apiHelper.deleteDatabase(databaseId);
};

export const test = base.extend<{ screenContext: (databaseId: string) => ScreenContext }>({
  screenContext: async ({ page, databasesPage, browserPage, workbenchPage, pubSubPage, settingsPage }, use) => {
    await use((databaseId) => ({
      page,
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
