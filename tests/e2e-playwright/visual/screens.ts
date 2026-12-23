import { Locator, Page } from '@playwright/test';
import { PLUGIN_STATES } from './plugins';
import {
  BROWSER_OVERLAYS,
  DATABASES_LIST_OVERLAYS,
  GLOBAL_OVERLAYS,
  PUBSUB_OVERLAYS,
  SETTINGS_OVERLAYS,
  SLOW_LOG_OVERLAYS,
} from './overlays';
import {
  ANALYTICS_STATES,
  BROWSER_STATES,
  DATABASES_LIST_STATES,
  GLOBAL_STATES,
  VECTOR_SEARCH_STATES,
  WORKBENCH_STATES,
} from './states';
import type { ApiHelper } from 'e2eSrc/helpers';
import { BrowserPage, DatabasesPage, SettingsPage, WorkbenchPage, PubSubPage } from 'e2eSrc/pages';

export interface ScreenContext {
  page: Page;
  apiHelper: ApiHelper;
  databaseId: string;
  databasesPage: DatabasesPage;
  browserPage: BrowserPage;
  workbenchPage: WorkbenchPage;
  pubSubPage: PubSubPage;
  settingsPage: SettingsPage;
}

export interface Screen {
  /** Snapshot file name, without theme suffix or extension. */
  name: string;
  /** Keys of `Pages` (ui constants/pages.ts) this screen shows, checked by the route-coverage spec. */
  routes?: string[];
  /** Drives the app to the state to capture. */
  open: (ctx: ScreenContext) => Promise<void>;
  /** Undoes state that `open` changed outside the page (settings, seeded data), so later screens are unaffected. */
  cleanup?: (ctx: ScreenContext) => Promise<void>;
  /** Set when `open` changes keys, so the browser database is seeded again afterwards. */
  mutatesData?: boolean;
  /** Extra elements to hide on this screen, on top of the values every screen masks. */
  mask?: (page: Page) => Locator[];
  /** `allow` keeps CSS animations running. Toasts close from an animation, so they need it. */
  animations?: 'allow' | 'disabled';
}

// This is a local dev tool that only runs in Chromium, so deep links are opened by URL.
const openPath =
  (getPath: (databaseId: string) => string) =>
  async ({ page, databaseId }: ScreenContext): Promise<void> => {
    await page.goto(getPath(databaseId));
  };

// Screens grouped by page; the screenshot and CSS-coverage specs both walk this list.
export const SCREENS: Screen[] = [
  // Global header
  ...GLOBAL_OVERLAYS,
  ...GLOBAL_STATES,

  // Databases list
  { name: 'databases-list', routes: ['home'], open: ({ databasesPage }) => databasesPage.goto() },
  ...DATABASES_LIST_OVERLAYS,
  ...DATABASES_LIST_STATES,

  // Browser
  {
    name: 'browser-key-list',
    routes: ['browser'],
    open: ({ browserPage, databaseId }) => browserPage.goto(databaseId),
  },
  {
    name: 'browser-add-key-dialog',
    open: async ({ browserPage, databaseId }) => {
      await browserPage.goto(databaseId);
      await browserPage.openAddKeyDialog();
    },
  },
  ...BROWSER_OVERLAYS,
  ...BROWSER_STATES,

  // Workbench
  { name: 'workbench', routes: ['workbench'], open: ({ workbenchPage, databaseId }) => workbenchPage.goto(databaseId) },
  ...WORKBENCH_STATES,
  ...PLUGIN_STATES,

  // Pub/Sub
  { name: 'pubsub', routes: ['pubSub'], open: ({ pubSubPage, databaseId }) => pubSubPage.goto(databaseId) },
  ...PUBSUB_OVERLAYS,

  // Analytics
  { name: 'analytics', routes: ['analytics'], open: openPath((id) => `/${id}/analytics`) },
  { name: 'slow-log', routes: ['slowLog'], open: openPath((id) => `/${id}/analytics/slowlog`) },
  ...SLOW_LOG_OVERLAYS,
  ...ANALYTICS_STATES,
  {
    name: 'database-analysis',
    routes: ['databaseAnalysis'],
    open: openPath((id) => `/${id}/analytics/database-analysis`),
  },
  { name: 'cluster-details', routes: ['clusterDetails'], open: openPath((id) => `/${id}/analytics/cluster-details`) },

  // Vector search
  { name: 'vector-search', routes: ['vectorSearch'], open: openPath((id) => `/${id}/vector-search`) },
  {
    name: 'vector-search-create-index',
    routes: ['vectorSearchCreateIndex'],
    open: openPath((id) => `/${id}/vector-search/create-index`),
  },

  ...VECTOR_SEARCH_STATES,

  // Redis Data Integration instances
  { name: 'rdi-instances', routes: ['rdi'], open: openPath(() => '/integrate') },

  // Settings
  { name: 'settings', routes: ['settings'], open: ({ settingsPage }) => settingsPage.goto() },
  ...SETTINGS_OVERLAYS,

  // Autodiscovery: Redis Enterprise, Redis Cloud, Sentinel and Azure
  {
    name: 'autodiscovery-enterprise',
    routes: ['redisEnterpriseAutodiscovery'],
    open: openPath(() => '/redis-enterprise-autodiscovery'),
  },
  { name: 'autodiscovery-cloud', routes: ['redisCloud'], open: openPath(() => '/redis-cloud') },
  {
    name: 'autodiscovery-cloud-subscriptions',
    routes: ['redisCloudSubscriptions'],
    open: openPath(() => '/redis-cloud/subscriptions'),
  },
  {
    name: 'autodiscovery-cloud-databases',
    routes: ['redisCloudDatabases'],
    open: openPath(() => '/redis-cloud/databases'),
  },
  {
    name: 'autodiscovery-cloud-result',
    routes: ['redisCloudDatabasesResult'],
    open: openPath(() => '/redis-cloud/databases-result'),
  },
  { name: 'autodiscovery-sentinel', routes: ['sentinel'], open: openPath(() => '/sentinel') },
  {
    name: 'autodiscovery-sentinel-databases',
    routes: ['sentinelDatabases'],
    open: openPath(() => '/sentinel/databases'),
  },
  {
    name: 'autodiscovery-sentinel-result',
    routes: ['sentinelDatabasesResult'],
    open: openPath(() => '/sentinel/databases-result'),
  },
  { name: 'autodiscovery-azure', routes: ['azure'], open: openPath(() => '/azure') },
  {
    name: 'autodiscovery-azure-subscriptions',
    routes: ['azureSubscriptions'],
    open: openPath(() => '/azure/subscriptions'),
  },
  { name: 'autodiscovery-azure-databases', routes: ['azureDatabases'], open: openPath(() => '/azure/databases') },
  {
    name: 'autodiscovery-azure-manual',
    routes: ['azureManualConnection'],
    open: openPath(() => '/azure/manual-connection'),
  },

  // Not found
  { name: 'not-found', routes: ['notFound'], open: openPath(() => '/not-found') },
];

/** Routes with no screen yet, and why. The route-coverage spec fails for any route in neither list. */
export const SKIPPED_ROUTES: Record<string, string> = {
  vectorSearchQuery: 'needs a search index, which needs the search module',
  rdiPipeline: 'needs an RDI instance (rdiMock)',
  rdiPipelineManagement: 'needs an RDI instance (rdiMock)',
  rdiPipelineManagementV2: 'needs an RDI instance (rdiMock)',
  rdiPipelineConfig: 'needs an RDI instance (rdiMock)',
  rdiPipelineJobs: 'needs an RDI instance (rdiMock)',
  rdiStatistics: 'needs an RDI instance (rdiMock)',
};
