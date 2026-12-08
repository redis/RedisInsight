import { test as base, ElectronApplication, Page, _electron as electron } from '@playwright/test';
import {
  BrowserPage,
  CliPanel,
  CommandHelperPanel,
  DatabasesPage,
  WorkbenchPage,
  AnalyticsPage,
  SettingsPage,
  PubSubPage,
  EulaPage,
  SidebarPanel,
  InsightsPanel,
  RedisToolsPanel,
  ProfilerPanel,
  TypeToConfirmModal,
  VectorSearchPage,
  RdiInstancesPage,
  RdiPipelinePage,
} from 'e2eSrc/pages';
import { ApiHelper, RdiMock, retry } from 'e2eSrc/helpers';

/**
 * Extended ElectronApplication with windowId for API authentication
 */
interface ElectronAppWithWindowId extends ElectronApplication {
  windowId?: string;
}

/**
 * Test-scoped fixtures
 */
type Fixtures = {
  apiHelper: ApiHelper;
  /**
   * Feature flag overrides applied via route interception on GET /api/features.
   * Keys are feature names (e.g. 'vectorSearchV2'), values are the desired flag state.
   * Set per-file or per-describe with test.use({ featureFlags: { vectorSearchV2: true } }).
   */
  featureFlags: Record<string, boolean>;
  /**
   * Browser page fixture
   * Use browserPage.goto(databaseId) to navigate
   */
  browserPage: BrowserPage;
  cliPanel: CliPanel;
  commandHelperPanel: CommandHelperPanel;
  databasesPage: DatabasesPage;
  workbenchPage: WorkbenchPage;
  analyticsPage: AnalyticsPage;
  settingsPage: SettingsPage;
  pubSubPage: PubSubPage;
  eulaPage: EulaPage;
  sidebarPanel: SidebarPanel;
  insightsPanel: InsightsPanel;
  redisToolsPanel: RedisToolsPanel;
  profilerPanel: ProfilerPanel;
  typeToConfirmModal: TypeToConfirmModal;
  vectorSearchPage: VectorSearchPage;
  rdiInstancesPage: RdiInstancesPage;
  rdiPipelinePage: RdiPipelinePage;
  /**
   * Fakes an RDI instance in the browser (see helpers/rdiMock.ts).
   * Call rdiMock.install(instance, pipelines) before navigating to the RDI pages.
   */
  rdiMock: RdiMock;
};

/**
 * Worker-scoped fixtures and options (shared across all tests in a worker)
 */
type WorkerFixtures = {
  /** Path to Electron executable - when set, tests run in Electron mode */
  electronExecutablePath: string | undefined;
  apiUrl: string;
  electronApp: ElectronAppWithWindowId | undefined;
};

/**
 * Base test with custom options and common fixtures
 */
/**
 * Feature flags the current test overrides on a page
 */
interface FeatureFlagOverrides {
  flags: Record<string, boolean>;
  isSocketRouted: boolean;
}

const FRESH_START_FLAG = 'e2eFreshStart';
// Workspace, open side panel and insights tab: the app reopens them on load
const FRESH_START_STORAGE = { local: ['homePage'], session: ['sidePanel', 'insightsPanel'] };
const freshStartPages = new WeakSet<Page>();

// Clears the stored UI state of the previous test before the app reads it. Only the
// load that follows the flag is cleared, so reloads inside a test keep their state.
const installFreshStart = async (page: Page): Promise<void> => {
  if (freshStartPages.has(page)) return;
  freshStartPages.add(page);

  await page.addInitScript(
    ({ flag, storage }) => {
      if (localStorage.getItem(flag) !== '1') return;
      localStorage.removeItem(flag);
      storage.local.forEach((key) => localStorage.removeItem(key));
      storage.session.forEach((key) => sessionStorage.removeItem(key));
    },
    { flag: FRESH_START_FLAG, storage: FRESH_START_STORAGE },
  );
};

// Sentry ingest hosts, blocked so the web build never reports from e2e runs.
const SENTRY_INGEST_URL = /^https:\/\/[^/]*\.sentry\.io\//;

const featureFlagOverridesByPage = new WeakMap<Page, FeatureFlagOverrides>();

const getFeatureFlagOverrides = (page: Page): FeatureFlagOverrides => {
  let overrides = featureFlagOverridesByPage.get(page);
  if (!overrides) {
    overrides = { flags: {}, isSocketRouted: false };
    featureFlagOverridesByPage.set(page, overrides);
  }
  return overrides;
};

const applyFeatureFlagOverrides = (json: { features?: Record<string, object> }, flags: Record<string, boolean>) => {
  json.features = json.features || {};
  for (const [name, flag] of Object.entries(flags)) {
    json.features[name] = { ...json.features[name], name, flag };
  }
  return json;
};

/**
 * The server also pushes its own flags over the socket (e.g. after a settings change), which would
 * replace the overridden ones in the app. A page keeps its WebSocket routes between tests, so the
 * handler is installed once and reads the flags of the current test.
 */
const installSocketFeatureFlagOverrides = async (page: Page, overrides: FeatureFlagOverrides): Promise<void> => {
  if (overrides.isSocketRouted) return;
  overrides.isSocketRouted = true;

  await page.routeWebSocket(/socket\.io/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((message) => server.send(message));
    server.onMessage((message) => {
      if (typeof message !== 'string' || Object.keys(overrides.flags).length === 0) return ws.send(message);

      // Socket.io event frame: `42["features",{...}]`, optionally with a namespace before the array
      const arrayStart = message.indexOf('[');
      if (!message.startsWith('42') || arrayStart < 0) return ws.send(message);

      try {
        const [event, data] = JSON.parse(message.slice(arrayStart));
        if (event !== 'features') return ws.send(message);
        ws.send(
          `${message.slice(0, arrayStart)}${JSON.stringify([event, applyFeatureFlagOverrides(data, overrides.flags)])}`,
        );
      } catch {
        ws.send(message);
      }
    });
  });
};

/**
 * A page with unsaved changes cancels `beforeunload`, which silently blocks Electron's reload and quit
 * and hangs the worker teardown. Ignore the cancellation instead.
 */
const ignoreUnloadPrompts = async (electronApp: ElectronApplication, mainWindow: Page): Promise<void> => {
  // The e2e package has no Electron types, so the parts of the main process API used here are typed locally
  type Cancelable = { preventDefault(): void };
  type UnloadSource = { on(event: 'will-prevent-unload', listener: (event: Cancelable) => void): unknown };

  await electronApp.evaluate(({ app, webContents }) => {
    const ignoreUnloadPrevention = (contents: UnloadSource) =>
      contents.on('will-prevent-unload', (event: Cancelable) => event.preventDefault());

    app.on('web-contents-created', (_event: unknown, contents: UnloadSource) => ignoreUnloadPrevention(contents));
    webContents.getAllWebContents().forEach(ignoreUnloadPrevention);
  });

  mainWindow.on('dialog', async (dialog) => {
    await dialog.dismiss().catch(() => {});
  });
};

const baseTest = base.extend<Fixtures, WorkerFixtures>({
  // Custom options - can be set per-project in playwright.config.ts
  // Worker-scoped so they're available to worker-scoped fixtures
  electronExecutablePath: [undefined, { option: true, scope: 'worker' }],
  apiUrl: ['', { option: true, scope: 'worker' }],
  featureFlags: [{}, { option: true }],

  // Electron app - worker-scoped, shared across all tests in a worker
  // Only launched when electronExecutablePath is set
  electronApp: [
    async ({ electronExecutablePath, apiUrl }, use) => {
      if (!electronExecutablePath) {
        // Browser mode - no Electron app needed
        await use(undefined);
        return;
      }

      console.log(`Launching Electron app: ${electronExecutablePath}`);

      const electronApp = await electron.launch({
        executablePath: electronExecutablePath,
        args: ['--no-sandbox'],
        timeout: 60000,
      });

      try {
        // Log Electron console messages for debugging
        electronApp.on('console', (msg) => {
          console.log(`[Electron] ${msg.type()}: ${msg.text()}`);
        });

        // Capture main process output for CI diagnostics
        const electronProcess = electronApp.process();
        electronProcess.stderr?.on('data', (data: Buffer) => {
          console.log(`[Electron stderr] ${data.toString().trimEnd()}`);
        });

        // Wait for the main window (not the splash screen)
        let mainWindow = await electronApp.firstWindow();

        // If we got the splash screen, wait for the main window
        if (mainWindow.url().includes('splash')) {
          console.log('Waiting for main window (splash detected)...');
          mainWindow = await electronApp.waitForEvent('window', {
            timeout: 5000,
          });
        }

        await ignoreUnloadPrompts(electronApp, mainWindow);

        // Wait for the page to fully load
        await mainWindow.waitForLoadState('load');

        // Additional wait for React to render and IPC to complete
        // The windowId is set in indexElectron.tsx after the IPC message is received
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Extract windowId from the Electron app's window object
        // The windowId is set via IPC and may take a moment to be available
        let windowId: string | undefined;
        const getWindowId = async () => {
          if (mainWindow.isClosed()) {
            throw new Error('Window was closed unexpectedly');
          }
          windowId = await mainWindow.evaluate(() => (window as Window & { windowId?: string }).windowId);
          if (!windowId) {
            throw new Error('windowId not yet available');
          }
        };
        await retry(getWindowId, {
          maxAttempts: 5,
          errorMessage: 'windowId not available - Electron app may not have initialized correctly',
        });
        console.log(`Got Electron windowId: ${windowId}`);

        // Wait for API to be available with windowId for authentication
        const apiHelper = new ApiHelper({ apiUrl, windowId });
        const checkApi = async () => {
          console.log(`Checking API at ${apiUrl} with windowId...`);
          await apiHelper.getDatabases();
          console.log('Electron API is ready');
        };
        await retry(checkApi, {
          maxAttempts: 5,
          errorMessage: 'Electron API did not become available',
        });
        await apiHelper.dispose();

        // Create extended electronApp with windowId
        const electronAppWithWindowId: ElectronAppWithWindowId = Object.assign(electronApp, {
          windowId: windowId,
        });

        await use(electronAppWithWindowId);
      } finally {
        console.log('Closing Electron app...');
        await electronApp.close();
      }
    },
    { scope: 'worker' },
  ],

  // Page - from Electron app or browser depending on mode
  page: async ({ electronApp, page, baseURL, featureFlags }, use) => {
    const setupFeatureFlagOverrides = async (targetPage: Page) => {
      const overrides = getFeatureFlagOverrides(targetPage);
      overrides.flags = featureFlags;
      await installSocketFeatureFlagOverrides(targetPage, overrides);

      if (Object.keys(featureFlags).length === 0) return;

      await targetPage.route('**/api/features', async (route) => {
        const response = await route.fetch();
        await route.fulfill({ json: applyFeatureFlagOverrides(await response.json(), overrides.flags) });
      });
    };

    if (!electronApp) {
      // Browser mode — set up route interception before navigating
      await page.context().route(SENTRY_INGEST_URL, (route) => route.abort());
      await setupFeatureFlagOverrides(page);

      if (page.url() === 'about:blank' && baseURL) {
        await page.goto(baseURL);
        await page.waitForLoadState('domcontentloaded');
      }
      // Skip onboarding by setting localStorage (faster than waiting for UI)
      // Setting to null marks onboarding as completed/skipped
      await page.evaluate(() => {
        localStorage.setItem('onboardingStep', 'null');
      });
      await use(page);
      return;
    }

    // Electron mode - get page from Electron app
    const electronPage = await electronApp.firstWindow();

    // Set up route interception before reload so features are overridden
    await setupFeatureFlagOverrides(electronPage);

    await installFreshStart(electronPage);

    // Skip onboarding and request a fresh start for the load below
    await electronPage.evaluate((flag) => {
      localStorage.setItem('onboardingStep', 'null');
      localStorage.setItem(flag, '1');
    }, FRESH_START_FLAG);
    // A full load without the hash also picks up data created in beforeAll
    await electronPage.goto(electronPage.url().split('#')[0]);
    await electronPage.waitForLoadState('domcontentloaded');

    await use(electronPage);

    // Remove route handlers so they don't leak to subsequent tests
    // sharing this Electron page within the same worker.
    await electronPage.unrouteAll({ behavior: 'wait' });
    // unrouteAll keeps WebSocket routes, so stop their handler from applying this test's flags
    getFeatureFlagOverrides(electronPage).flags = {};
  },

  apiHelper: async ({ apiUrl, electronApp }, use) => {
    // Get windowId from electronApp if available (for Electron API authentication)
    const windowId = electronApp?.windowId;

    const helper = new ApiHelper({ apiUrl, windowId });
    await helper.ensureEulaAccepted();
    await use(helper);
    await helper.dispose();
  },

  browserPage: async ({ page }, use) => {
    await use(new BrowserPage(page));
  },

  cliPanel: async ({ page }, use) => {
    await use(new CliPanel(page));
  },

  commandHelperPanel: async ({ page }, use) => {
    await use(new CommandHelperPanel(page));
  },

  databasesPage: async ({ page }, use) => {
    await use(new DatabasesPage(page));
  },

  workbenchPage: async ({ page }, use) => {
    await use(new WorkbenchPage(page));
  },

  analyticsPage: async ({ page }, use) => {
    await use(new AnalyticsPage(page));
  },

  settingsPage: async ({ page }, use) => {
    await use(new SettingsPage(page));
  },

  pubSubPage: async ({ page }, use) => {
    await use(new PubSubPage(page));
  },

  eulaPage: async ({ page }, use) => {
    await use(new EulaPage(page));
  },

  sidebarPanel: async ({ page }, use) => {
    await use(new SidebarPanel(page));
  },

  insightsPanel: async ({ page }, use) => {
    await use(new InsightsPanel(page));
  },

  redisToolsPanel: async ({ page }, use) => {
    await use(new RedisToolsPanel(page));
  },

  profilerPanel: async ({ page }, use) => {
    await use(new ProfilerPanel(page));
  },

  typeToConfirmModal: async ({ page }, use) => {
    await use(new TypeToConfirmModal(page));
  },

  vectorSearchPage: async ({ page }, use) => {
    await use(new VectorSearchPage(page));
  },

  rdiInstancesPage: async ({ page }, use) => {
    await use(new RdiInstancesPage(page));
  },

  rdiPipelinePage: async ({ page }, use) => {
    await use(new RdiPipelinePage(page));
  },

  rdiMock: async ({ page }, use) => {
    await use(new RdiMock(page));
  },
});

export const test = baseTest;
export { expect } from '@playwright/test';
