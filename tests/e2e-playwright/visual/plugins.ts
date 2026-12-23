import { expect, Locator, Page } from '@playwright/test';
import { VISUAL_INDEX_NAME } from './fixture';
import type { Screen, ScreenContext } from './screens';

// Workbench results rendered by the built-in plugins. Each plugin draws inside an iframe that
// loads its own theme and global stylesheets, so these screens cover styles the page screens do not.

const KEY_PREFIX = 'test-visual-';
const GEO_KEY = `${KEY_PREFIX}geo`;
const TS_KEY = `${KEY_PREFIX}ts`;
const PLUGIN_RESULT = '[data-testid="query-plugin-result"] iframe';

const pluginFrame = (page: Page) => page.frameLocator(PLUGIN_RESULT).first();

const clearHistory = ({ apiHelper, databaseId }: ScreenContext): Promise<void> =>
  apiHelper.deleteCommandExecutions(databaseId, 'WORKBENCH');

const dropKeys =
  (...keys: string[]) =>
  async ({ apiHelper, databaseId }: ScreenContext): Promise<void> => {
    for (const key of keys) {
      await apiHelper.sendCommand(databaseId, `DEL ${key}`);
    }
    await clearHistory({ apiHelper, databaseId } as ScreenContext);
  };

/** Runs a command in the Workbench and waits until the plugin has drawn something. */
const openPluginResult =
  (command: string, seed?: (ctx: ScreenContext) => Promise<void>): Screen['open'] =>
  async (ctx) => {
    await seed?.(ctx);
    await ctx.workbenchPage.goto(ctx.databaseId);
    await ctx.workbenchPage.executeCommand(command);
    await expect(ctx.page.locator(PLUGIN_RESULT).first()).toBeVisible();
    await expect
      .poll(async () => (await pluginFrame(ctx.page).locator('body').first().innerText()).trim().length)
      .toBeGreaterThan(0);
  };

const seedGeo = async ({ apiHelper, databaseId }: ScreenContext): Promise<void> => {
  await apiHelper.sendCommand(databaseId, `DEL ${GEO_KEY}`);
  await apiHelper.sendCommand(databaseId, `GEOADD ${GEO_KEY} 13.361389 38.115556 Palermo 15.087269 37.502669 Catania`);
};

const seedTimeSeries = async ({ apiHelper, databaseId }: ScreenContext): Promise<void> => {
  await apiHelper.sendCommand(databaseId, `DEL ${TS_KEY}`);
  for (const [index, value] of [3, 7, 5, 9, 4].entries()) {
    await apiHelper.sendCommand(databaseId, `TS.ADD ${TS_KEY} ${1700000000000 + index * 60000} ${value}`);
  }
};

// Values that change per run: client ids, ports, ages and idle times.
const tableCells = (page: Page): Locator[] => [pluginFrame(page).locator('td')];

export const PLUGIN_STATES: Screen[] = [
  {
    name: 'plugin-search-table',
    open: openPluginResult(`FT.SEARCH ${VISUAL_INDEX_NAME} "*"`),
    cleanup: clearHistory,
  },
  {
    name: 'plugin-search-info',
    open: openPluginResult(`FT.INFO ${VISUAL_INDEX_NAME}`),
    mask: tableCells,
    cleanup: clearHistory,
  },
  {
    name: 'plugin-clients-list',
    open: openPluginResult('CLIENT LIST'),
    mask: tableCells,
    cleanup: clearHistory,
  },
  {
    name: 'plugin-json-view',
    open: openPluginResult(`JSON.GET ${KEY_PREFIX}json`),
    cleanup: clearHistory,
  },
  {
    name: 'plugin-geo-details',
    open: openPluginResult(`GEODIST ${GEO_KEY} Palermo Catania km`, seedGeo),
    cleanup: dropKeys(GEO_KEY),
  },
  {
    name: 'plugin-timeseries-chart',
    open: openPluginResult(`TS.RANGE ${TS_KEY} - +`, seedTimeSeries),
    cleanup: dropKeys(TS_KEY),
  },
  {
    name: 'plugin-explain',
    open: openPluginResult(`FT.EXPLAIN ${VISUAL_INDEX_NAME} "(@title:red @title:running) | @price:[10 100]"`),
    cleanup: clearHistory,
  },
];
