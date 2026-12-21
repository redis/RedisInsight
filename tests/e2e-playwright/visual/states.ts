import { expect, Locator, Page } from '@playwright/test';
import { BottomPanel, CliPanel, EulaPage, ProfilerPanel, VectorSearchPage } from 'e2eSrc/pages';
import type { KeyType } from 'e2eSrc/types';
import { VISUAL_DB_NAME, VISUAL_INDEX_NAME } from './fixture';
import type { Screen, ScreenContext } from './screens';

// Data states and dialogs that need setup beyond a click: seeded keys, search index, forms, panels.
// screens.ts places each group next to its page.

const KEY_PREFIX = 'test-visual-';
const TOAST_KEY = `${KEY_PREFIX}toast`;
const SLOW_LOG_THRESHOLD_DEFAULT = 10000;
// "14:49:30 21 Dec 2026", shown for report and slow log times.
const DATE_TIME_PATTERN = /\d{2}:\d{2}:\d{2} \d{1,2} \w{3} \d{4}/;
const INDEX_QUERY = `FT.SEARCH ${VISUAL_INDEX_NAME} "*"`;

const databaseRow = (page: Page): Locator => page.getByRole('row', { name: new RegExp(VISUAL_DB_NAME) });

const openEditDatabase = async ({ databasesPage, page }: ScreenContext): Promise<void> => {
  await databasesPage.goto();
  const row = databaseRow(page);
  await row.hover();
  await row.getByTestId(/controls-button/).click();
  await page.getByRole('button', { name: /edit instance/i }).click();
  await expect(page.getByRole('dialog', { name: /edit database/i })).toBeVisible();
};

const openKey =
  (keyName: string) =>
  async ({ browserPage, page, databaseId }: ScreenContext): Promise<void> => {
    await browserPage.goto(databaseId);
    await page.getByText(`${KEY_PREFIX}${keyName}`, { exact: true }).click();
    await expect(page.getByTestId('key-details-header')).toBeVisible();
  };

const openAddKeyForm =
  (type: KeyType): Screen['open'] =>
  async ({ browserPage, databaseId }) => {
    await browserPage.goto(databaseId);
    await browserPage.openAddKeyDialog();
    await browserPage.addKeyDialog.selectKeyType(type);
  };

const openVectorSearchList = async ({ page, databaseId }: ScreenContext): Promise<VectorSearchPage> => {
  const vectorSearch = new VectorSearchPage(page);
  await vectorSearch.goto(databaseId);
  await expect(vectorSearch.indexList.getIndexName(VISUAL_INDEX_NAME)).toBeVisible();
  return vectorSearch;
};

const openVectorSearchQuery = async (ctx: ScreenContext): Promise<VectorSearchPage> => {
  const vectorSearch = await openVectorSearchList(ctx);
  await vectorSearch.indexList.openQuery(VISUAL_INDEX_NAME);
  await expect(vectorSearch.queryPageWrapper).toBeVisible();
  return vectorSearch;
};

const dismissQueryOnboarding = async (vectorSearch: VectorSearchPage): Promise<void> => {
  const { queryOnboardingDismiss } = vectorSearch.queryEditor;
  if (await queryOnboardingDismiss.isVisible().catch(() => false)) await queryOnboardingDismiss.click();
};

// Toasts close on their own; hovering one pauses the timer so the screenshot can catch it.
const holdToast = async (page: Page): Promise<void> => {
  const toast = page.getByRole('alert').first();
  await expect(toast).toBeVisible();
  await toast.hover();
};

// Workbench and CLI commands are stored as history per database, so clear them to keep screens independent.
const clearCommandHistory = ({ apiHelper, databaseId }: ScreenContext): Promise<void> =>
  apiHelper.deleteCommandExecutions(databaseId, 'WORKBENCH');

// Databases list: edit and clone dialogs, row selection, export and the empty search.
export const DATABASES_LIST_STATES: Screen[] = [
  { name: 'dialog-edit-database', open: openEditDatabase },
  {
    name: 'dialog-clone-database',
    open: async (ctx) => {
      await openEditDatabase(ctx);
      await ctx.page.getByTestId('clone-db-btn').click();
      await expect(ctx.page.getByRole('dialog', { name: /clone database/i })).toBeVisible();
    },
  },
  {
    name: 'databases-list-selected',
    open: async ({ databasesPage, page }) => {
      await databasesPage.goto();
      await databaseRow(page).getByRole('checkbox').check();
      await expect(page.getByRole('button', { name: 'Export' })).toBeVisible();
    },
  },
  {
    name: 'popover-export-databases',
    open: async ({ databasesPage, page }) => {
      await databasesPage.goto();
      await databaseRow(page).getByRole('checkbox').check();
      await page.getByRole('button', { name: 'Export' }).click();
      await expect(page.getByTestId('export-popover')).toBeVisible();
    },
  },
  {
    name: 'databases-list-search-empty',
    open: async ({ databasesPage, page }) => {
      await databasesPage.goto();
      await page.getByTestId('search-database-list').fill('no-such-database');
      await expect(databaseRow(page)).toHaveCount(0);
    },
  },
];

// Browser: key details per data type, add-key forms, edit modes, views, filters and toasts.
export const BROWSER_STATES: Screen[] = [
  { name: 'key-details-zset', open: openKey('zset') },
  { name: 'key-details-stream', open: openKey('stream') },
  { name: 'key-details-json', open: openKey('json') },
  {
    name: 'key-edit-string',
    open: async (ctx) => {
      await openKey('string')(ctx);
      await ctx.page.getByTestId('edit-key-value-btn').click();
    },
  },
  {
    name: 'key-hash-add-fields',
    open: async (ctx) => {
      await openKey('hash')(ctx);
      await ctx.page.getByRole('button', { name: 'Add Fields' }).click();
    },
  },
  { name: 'add-key-hash', open: openAddKeyForm('Hash') },
  { name: 'add-key-list', open: openAddKeyForm('List') },
  { name: 'add-key-zset', open: openAddKeyForm('Sorted Set') },
  { name: 'add-key-stream', open: openAddKeyForm('Stream') },
  { name: 'add-key-json', open: openAddKeyForm('JSON') },
  {
    name: 'browser-tree-view',
    open: async ({ browserPage, databaseId, page }) => {
      await browserPage.goto(databaseId);
      await browserPage.keyList.treeViewButton.click();
      await expect(page.getByTestId(/^node-item_/).first()).toBeVisible();
    },
  },
  {
    name: 'browser-filtered-by-type',
    open: async ({ browserPage, databaseId }) => {
      await browserPage.goto(databaseId);
      await browserPage.keyList.filterByType('Hash');
    },
  },
  {
    name: 'browser-search-no-results',
    open: async ({ browserPage, databaseId }) => {
      await browserPage.goto(databaseId);
      await browserPage.keyList.searchKeys('no-such-key-*');
    },
  },
  {
    name: 'toast-success',
    animations: 'allow',
    open: async ({ browserPage, databaseId, page }) => {
      await browserPage.goto(databaseId);
      await browserPage.openAddKeyDialog();
      await browserPage.addKeyDialog.selectKeyType('String');
      await browserPage.addKeyDialog.fillKeyName(TOAST_KEY);
      await browserPage.addKeyDialog.fillStringValue('value');
      await browserPage.addKeyDialog.clickAddKey();
      await holdToast(page);
    },
    cleanup: async ({ apiHelper, databaseId }) => {
      await apiHelper.deleteKeysByPattern(databaseId, TOAST_KEY);
    },
  },
  {
    name: 'toast-error',
    animations: 'allow',
    open: async ({ browserPage, databaseId, page }) => {
      await browserPage.goto(databaseId);
      await browserPage.openAddKeyDialog();
      await browserPage.addKeyDialog.selectKeyType('String');
      // An existing name makes the API refuse the key.
      await browserPage.addKeyDialog.fillKeyName(`${KEY_PREFIX}string`);
      await browserPage.addKeyDialog.fillStringValue('value');
      await browserPage.addKeyDialog.clickAddKey();
      await holdToast(page);
    },
  },
];

// Workbench and the bottom panels: results, CLI, command helper and profiler.
export const WORKBENCH_STATES: Screen[] = [
  {
    name: 'workbench-results',
    open: async ({ workbenchPage, databaseId }) => {
      await workbenchPage.goto(databaseId);
      await workbenchPage.executeCommand(`HGETALL ${KEY_PREFIX}hash`);
      await workbenchPage.executeCommand(`LRANGE ${KEY_PREFIX}list 0 -1`);
    },
    cleanup: clearCommandHistory,
  },
  {
    name: 'panel-cli',
    open: async ({ browserPage, databaseId, page }) => {
      await browserPage.goto(databaseId);
      await new BottomPanel(page).openCli();
      const cli = new CliPanel(page);
      await cli.executeCommandAndWait('PING');
      await cli.executeCommandAndWait('NOSUCHCOMMAND');
    },
  },
  {
    name: 'panel-command-helper',
    open: async ({ browserPage, databaseId, page }) => {
      await browserPage.goto(databaseId);
      await new BottomPanel(page).openCommandHelper();
    },
  },
  {
    name: 'panel-profiler',
    open: async ({ browserPage, databaseId, page }) => {
      await browserPage.goto(databaseId);
      await new BottomPanel(page).openProfiler();
      await expect(new ProfilerPanel(page).startButton).toBeVisible();
    },
  },
];

// Vector search with an index: list, query page, results, library and the dialogs around them.
export const VECTOR_SEARCH_STATES: Screen[] = [
  {
    name: 'vector-search-query-onboarding',
    open: async (ctx) => {
      await openVectorSearchQuery(ctx);
      await expect(ctx.page.getByText('Start exploring your data')).toBeVisible();
    },
  },
  {
    name: 'vector-search-query',
    open: async (ctx) => {
      await dismissQueryOnboarding(await openVectorSearchQuery(ctx));
    },
  },
  {
    name: 'vector-search-query-results',
    open: async (ctx) => {
      const vectorSearch = await openVectorSearchQuery(ctx);
      await dismissQueryOnboarding(vectorSearch);
      await vectorSearch.queryEditor.typeQuery(INDEX_QUERY);
      await vectorSearch.queryEditor.runButton.click();
      await expect(vectorSearch.queryResults.container).toBeVisible();
    },
  },
  {
    name: 'vector-search-query-library',
    open: async (ctx) => {
      const vectorSearch = await openVectorSearchQuery(ctx);
      await dismissQueryOnboarding(vectorSearch);
      await vectorSearch.selectQueryLibraryTab();
    },
  },
  {
    name: 'dialog-save-query',
    open: async (ctx) => {
      const vectorSearch = await openVectorSearchQuery(ctx);
      await dismissQueryOnboarding(vectorSearch);
      await vectorSearch.queryEditor.typeQuery(INDEX_QUERY);
      await vectorSearch.queryEditor.saveButton.click();
      await expect(ctx.page.getByRole('dialog')).toBeVisible();
    },
  },
  {
    name: 'panel-index-info',
    open: async (ctx) => {
      const vectorSearch = await openVectorSearchList(ctx);
      await vectorSearch.indexList.getActionsMenuTrigger(VISUAL_INDEX_NAME).click();
      await vectorSearch.indexList.getActionMenuItem('View').click();
      await expect(vectorSearch.indexInfoPanel.container).toBeVisible();
    },
  },
  {
    name: 'dialog-delete-index',
    open: async (ctx) => {
      const vectorSearch = await openVectorSearchList(ctx);
      await vectorSearch.indexList.getActionsMenuTrigger(VISUAL_INDEX_NAME).click();
      await vectorSearch.indexList.getActionMenuItem('Delete').click();
      await expect(ctx.page.getByRole('dialog')).toBeVisible();
    },
  },
  {
    name: 'dialog-pick-sample-data',
    open: async (ctx) => {
      const vectorSearch = await openVectorSearchList(ctx);
      await vectorSearch.openSampleDataModal();
    },
  },
  {
    name: 'vector-search-create-index-existing-data',
    open: async (ctx) => {
      const vectorSearch = await openVectorSearchList(ctx);
      await vectorSearch.navigateToCreateIndex();
    },
  },
];

// Analytics with data: a finished database analysis and slow log entries.
export const ANALYTICS_STATES: Screen[] = [
  {
    name: 'database-analysis-report',
    mask: (page) => [page.getByText(DATE_TIME_PATTERN)],
    open: async ({ apiHelper, databaseId, page }) => {
      await apiHelper.createDatabaseAnalysis(databaseId);
      await page.goto(`/${databaseId}/analytics/database-analysis`);
    },
  },
  {
    name: 'slow-log-entries',
    // Entry times, durations and the header summary change on every run.
    mask: (page) => [page.getByText(DATE_TIME_PATTERN), page.getByText(/^0\.\d+$/), page.getByText(/Execution time/)],
    open: async ({ apiHelper, databaseId, page }) => {
      await apiHelper.sendCommand(databaseId, 'CONFIG SET slowlog-log-slower-than 0');
      await apiHelper.sendCommand(databaseId, 'SLOWLOG RESET');
      await apiHelper.sendCommand(databaseId, `GET ${KEY_PREFIX}string`);
      await apiHelper.sendCommand(databaseId, `HGETALL ${KEY_PREFIX}hash`);
      await page.goto(`/${databaseId}/analytics/slowlog`);
    },
    cleanup: async (ctx) => {
      await ctx.apiHelper.sendCommand(
        ctx.databaseId,
        `CONFIG SET slowlog-log-slower-than ${SLOW_LOG_THRESHOLD_DEFAULT}`,
      );
      await ctx.apiHelper.sendCommand(ctx.databaseId, 'SLOWLOG RESET');
      await clearCommandHistory(ctx);
    },
  },
];

// Global: the first-run consent dialog. The settings response is served without agreements,
// so the server state stays untouched.
export const GLOBAL_STATES: Screen[] = [
  {
    name: 'dialog-eula',
    open: async ({ page }) => {
      await page.route('**/api/settings', async (route) => {
        if (route.request().method() !== 'GET') return route.continue();
        const response = await route.fetch();
        const settings = await response.json();
        return route.fulfill({ response, json: { ...settings, agreements: null } });
      });
      await page.goto('/');
      await expect(new EulaPage(page).dialog).toBeVisible();
    },
  },
];
