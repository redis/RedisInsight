import { expect, Locator } from '@playwright/test';
import type { Screen, ScreenContext } from './screens';

// Anything a trigger can open that renders in a portal on top of the page.
const OVERLAY_SELECTOR = [
  '[role="dialog"]',
  '[role="menu"]',
  '[role="listbox"]',
  '[role="tooltip"]',
  '[data-radix-popper-content-wrapper]',
].join(',');

const KEY_PREFIX = 'test-visual-';
const SETTINGS_EXPANDED_HEIGHT = 2200;

const overlayOf = ({ page }: ScreenContext): Locator => page.locator(OVERLAY_SELECTOR).first();

/** Opens a page, clicks a trigger and waits for an overlay to show. */
const clickToOpen =
  (
    openPage: (ctx: ScreenContext) => Promise<void>,
    getTrigger: (ctx: ScreenContext) => Locator,
    // Side panels and inline editors have no ARIA role, so they name what to wait for.
    getOpened: (ctx: ScreenContext) => Locator = overlayOf,
  ): Screen['open'] =>
  async (ctx) => {
    await openPage(ctx);
    await getTrigger(ctx).click();
    await expect(getOpened(ctx)).toBeVisible();
  };

const onHome = ({ databasesPage }: ScreenContext): Promise<void> => databasesPage.goto();
const onBrowser = ({ browserPage, databaseId }: ScreenContext): Promise<void> => browserPage.goto(databaseId);
const onSlowLog = async ({ page, databaseId }: ScreenContext): Promise<void> => {
  await page.goto(`/${databaseId}/analytics/slowlog`);
};

const openKey =
  (keyName: string): Screen['open'] =>
  async (ctx) => {
    await onBrowser(ctx);
    await ctx.page.getByText(`${KEY_PREFIX}${keyName}`, { exact: true }).click();
    await expect(ctx.page.getByTestId('key-details-header')).toBeVisible();
  };

// Overlays and states per page. screens.ts places each group next to its page.

// Global header, shown on every page and captured from the databases list.
export const GLOBAL_OVERLAYS: Screen[] = [
  { name: 'menu-notifications', open: clickToOpen(onHome, ({ page }) => page.getByTestId('notification-menu-button')) },
  { name: 'menu-help', open: clickToOpen(onHome, ({ page }) => page.getByTestId('help-menu-button')) },
  {
    name: 'panel-redis-tools',
    open: clickToOpen(
      onHome,
      ({ page }) => page.getByTestId('redis-tools-trigger'),
      ({ page }) => page.getByTestId('redis-tools-panel'),
    ),
  },
  {
    name: 'panel-insights',
    open: clickToOpen(
      onHome,
      ({ page }) => page.getByTestId('insights-trigger'),
      ({ page }) => page.getByTestId('insights-tabs'),
    ),
  },
];

// Databases list: add dialog, column picker, per-row menu and tags.
export const DATABASES_LIST_OVERLAYS: Screen[] = [
  {
    name: 'dialog-add-database',
    open: clickToOpen(onHome, ({ page }) => page.getByTestId('add-redis-database-short')),
  },
  { name: 'popover-home-columns', open: clickToOpen(onHome, ({ page }) => page.getByTestId('btn-columns-config')) },
  {
    name: 'menu-database-controls',
    open: clickToOpen(onHome, ({ page }) => page.getByTestId(/^controls-button-/).first()),
  },
  {
    name: 'dialog-database-tags',
    open: clickToOpen(onHome, ({ page }) => page.getByTestId(/^manage-instance-tags-/).first()),
  },
];

// Browser: key list toolbars and popovers, then key details for each data type.
export const BROWSER_OVERLAYS: Screen[] = [
  { name: 'dropdown-key-type', open: clickToOpen(onBrowser, ({ page }) => page.getByTestId('select-filter-key-type')) },
  {
    name: 'panel-bulk-actions',
    open: clickToOpen(
      onBrowser,
      ({ page }) => page.getByTestId('btn-bulk-actions'),
      ({ page }) => page.getByTestId('bulk-actions-content'),
    ),
  },
  {
    name: 'popover-browser-columns',
    open: clickToOpen(onBrowser, ({ page }) => page.getByTestId('btn-columns-actions')),
  },
  {
    name: 'popover-tree-settings',
    open: clickToOpen(onBrowser, ({ page }) => page.getByTestId('tree-view-settings-btn')),
  },
  {
    name: 'popover-keys-auto-refresh',
    open: clickToOpen(onBrowser, ({ page }) => page.getByTestId('keys-auto-refresh-config-btn')),
  },
  {
    name: 'dropdown-database-switcher',
    open: clickToOpen(onBrowser, ({ page }) => page.getByTestId('nav-instance-popover-btn')),
  },
  {
    name: 'inline-database-index',
    open: clickToOpen(
      onBrowser,
      ({ page }) => page.getByTestId('change-index-btn'),
      ({ page }) => page.getByTestId('change-index-input'),
    ),
  },
  { name: 'key-details-hash', open: openKey('hash') },
  { name: 'key-details-string', open: openKey('string') },
  { name: 'key-details-list', open: openKey('list') },
  { name: 'key-details-set', open: openKey('set') },
  {
    name: 'popover-delete-key',
    open: clickToOpen(openKey('hash'), ({ page }) => page.getByTestId('delete-key-btn').last()),
  },
  {
    name: 'dropdown-key-format',
    open: clickToOpen(openKey('string'), ({ page }) => page.getByTestId('select-format-key-value')),
  },
];

// Pub/Sub: an active subscription.
export const PUBSUB_OVERLAYS: Screen[] = [
  {
    name: 'pubsub-subscribed',
    open: async ({ pubSubPage, databaseId, page }) => {
      await pubSubPage.goto(databaseId);
      await page.getByTestId('subscribe-btn').click();
      await expect(page.getByText('Unsubscribe', { exact: false }).first()).toBeVisible();
    },
  },
];

// Analytics, slow log: configure popover, count dropdown and info tooltip.
export const SLOW_LOG_OVERLAYS: Screen[] = [
  { name: 'popover-slowlog-configure', open: clickToOpen(onSlowLog, ({ page }) => page.getByTestId('configure-btn')) },
  { name: 'dropdown-slowlog-count', open: clickToOpen(onSlowLog, ({ page }) => page.getByTestId('count-select')) },
  {
    name: 'tooltip-slowlog-info',
    open: async (ctx) => {
      await onSlowLog(ctx);
      await ctx.page.getByTestId('slow-log-tooltip-icon').hover();
      await expect(overlayOf(ctx)).toBeVisible();
    },
  },
];

// Settings: every section expanded.
export const SETTINGS_OVERLAYS: Screen[] = [
  {
    name: 'settings-expanded',
    open: async ({ page, settingsPage }) => {
      // The page scrolls inside a container, so a tall viewport is what shows every section.
      await page.setViewportSize({ width: 1440, height: SETTINGS_EXPANDED_HEIGHT });
      await settingsPage.goto();
      for (const header of [
        settingsPage.generalSectionHeader,
        settingsPage.privacySectionHeader,
        settingsPage.workbenchSectionHeader,
        settingsPage.advancedSectionHeader,
      ]) {
        await header.click();
      }
    },
  },
];
