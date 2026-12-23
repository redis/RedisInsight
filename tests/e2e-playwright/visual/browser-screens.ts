import { expect, Locator, Page } from '@playwright/test';
import type { KeyType } from 'e2eSrc/types';
import { standaloneConfig } from 'e2eSrc/config/databases/standalone';
import { BottomPanel } from 'e2eSrc/pages';
import { BROWSER_DB_INDEX, KEYS } from './browser-fixture';
import { runCommands } from './resp';
import type { Screen, ScreenContext } from './screens';

// The browser page with many keys of every type and size. Screens are grouped by what they show.

/** A TTL that counts down changes on every capture, so anything showing one is hidden. "No limit" is stable and stays visible. */
const ttlMask = (page: Page): Locator[] => [page.getByTestId(/ttl/i).filter({ hasText: /\d/ })];

const onBrowser = ({ browserPage, databaseId }: ScreenContext): Promise<void> => browserPage.goto(databaseId);

// The tree is the default view, so list screens switch to it first.
const onList = async (ctx: ScreenContext): Promise<void> => {
  await onBrowser(ctx);
  await ctx.browserPage.keyList.switchToListView();
};

// Scan order is the same for the same data, so the third row is the same key on every run.
const listRow = ({ page }: ScreenContext): Locator => page.getByTestId('keyList-table').getByTestId(/^key-/).nth(2);

const showColumns = async ({ page }: ScreenContext): Promise<void> => {
  await page.getByTestId('btn-columns-actions').click();
  await page.getByTestId('show-key-size').check();
  await page.getByTestId('show-ttl').check();
  await page.keyboard.press('Escape');
};

const scrollKeyList = async ({ page }: ScreenContext, pixels: number): Promise<void> => {
  await page.getByTestId('keyList-table').hover();
  await page.mouse.wheel(0, pixels);
  // A virtual list renders the new rows after the wheel event settles.
  await page.waitForTimeout(400);
};

const filterType =
  (type: KeyType): Screen['open'] =>
  async (ctx) => {
    await onList(ctx);
    await ctx.browserPage.keyList.filterByType(type);
    await expect(ctx.browserPage.keyList.keyTypeFilter).toContainText(type);
  };

const openTree = async (ctx: ScreenContext): Promise<void> => {
  await onBrowser(ctx);
  await expect(ctx.page.getByTestId(/^node-item_/).first()).toBeVisible();
};

const expandFolder = async ({ page }: ScreenContext, folder: string): Promise<void> => {
  await page.getByTestId(`node-item_${folder}`).click();
  await expect(page.getByTestId(`node-item_${folder}--expanded`)).toBeVisible();
};

// Key list: the full list, scrolling, columns, special names, type filters, patterns and search history.
const KEY_LIST_SCREENS: Screen[] = [
  { name: 'br-list-default', mask: ttlMask, open: onList },
  {
    name: 'br-list-scrolled-middle',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await scrollKeyList(ctx, 3000);
    },
  },
  {
    name: 'br-list-scrolled-bottom',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await scrollKeyList(ctx, 100000);
    },
  },
  {
    name: 'br-list-columns-size-ttl',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await showColumns(ctx);
    },
  },
  {
    name: 'br-list-special-names',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await ctx.browserPage.keyList.searchKeys('[a日ekк]*');
    },
  },
  {
    name: 'br-list-row-hover',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await listRow(ctx).hover();
    },
  },
  {
    name: 'br-list-row-selected',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await listRow(ctx).click();
      await expect(ctx.page.getByTestId('key-details-header')).toBeVisible();
    },
  },
  ...(['String', 'Hash', 'List', 'Set', 'Sorted Set', 'Stream', 'JSON', 'Vector Set'] as KeyType[]).map(
    (type): Screen => ({
      name: `br-filter-${type.toLowerCase().replace(/\s+/g, '-')}`,
      mask: ttlMask,
      open: filterType(type),
    }),
  ),
  {
    name: 'br-search-pattern',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await ctx.browserPage.keyList.searchKeys('user:00*');
    },
  },
  {
    name: 'br-search-filter-and-pattern',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await ctx.browserPage.keyList.filterByType('Hash');
      await ctx.browserPage.keyList.searchKeys('user:01*');
    },
  },
  {
    name: 'br-search-history',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await ctx.browserPage.keyList.searchKeys('user:00*');
      await ctx.browserPage.keyList.clearSearch();
      await ctx.browserPage.keyList.searchKeys('cache:*');
      await ctx.browserPage.keyList.clearSearch();
      await ctx.page.getByTestId('show-suggestions-btn').click();
      await expect(ctx.page.getByTestId('suggestions')).toBeVisible();
    },
  },
  {
    name: 'br-search-by-values-mode',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.browserPage.keyList.searchByValuesButton.click();
      await expect(ctx.browserPage.keyList.indexSelector).toBeVisible();
    },
  },
  {
    name: 'br-search-focused',
    mask: ttlMask,
    open: async (ctx) => {
      await onList(ctx);
      await ctx.browserPage.keyList.searchInput.focus();
    },
  },
];

// Tree view: folders, nesting and the selected key.
const TREE_SCREENS: Screen[] = [
  { name: 'br-tree-collapsed', mask: ttlMask, open: openTree },
  {
    name: 'br-tree-folder-expanded',
    mask: ttlMask,
    open: async (ctx) => {
      await openTree(ctx);
      await expandFolder(ctx, 'user');
    },
  },
  {
    name: 'br-tree-two-folders-expanded',
    mask: ttlMask,
    open: async (ctx) => {
      await openTree(ctx);
      await expandFolder(ctx, 'user');
      await expandFolder(ctx, 'cache');
    },
  },
  {
    name: 'br-tree-nested-expanded',
    mask: ttlMask,
    open: async (ctx) => {
      await openTree(ctx);
      await expandFolder(ctx, 'user');
      await expandFolder(ctx, 'user:001');
    },
  },
  {
    name: 'br-tree-key-selected',
    mask: ttlMask,
    open: async (ctx) => {
      await openTree(ctx);
      await expandFolder(ctx, 'leaderboard');
      await ctx.page.getByRole('treeitem').filter({ hasText: 'daily' }).click();
      await expect(ctx.page.getByTestId('key-details-header')).toBeVisible();
    },
  },
];

// Opens a key by searching for its exact name, so the row does not depend on scan order.
const openKey =
  (keyName: string): Screen['open'] =>
  async (ctx) => {
    await onList(ctx);
    await ctx.browserPage.keyList.searchKeys(keyName);
    await ctx.browserPage.keyList.clickKey(keyName);
    await expect(ctx.page.getByTestId('key-details-header')).toBeVisible();
    await expect(ctx.page.getByTestId('key-details-header').getByText(keyName, { exact: true })).toBeVisible();
  };

/** Opens a key, then runs `then` on the details panel. */
const openKeyThen =
  (keyName: string, then: (ctx: ScreenContext) => Promise<void>): Screen['open'] =>
  async (ctx) => {
    await openKey(keyName)(ctx);
    await then(ctx);
  };

const detail = (name: string, keyName: string, mask: Screen['mask'] = ttlMask): Screen => ({
  name,
  mask,
  open: openKey(keyName),
});

const chooseFormat =
  (format: string) =>
  async ({ page }: ScreenContext): Promise<void> => {
    await page.getByTestId('select-format-key-value').click();
    await page.getByRole('option', { name: format, exact: true }).click();
  };

// Key details: every type in small and large sizes, with the viewer options of each.
const STRING_SCREENS: Screen[] = [
  detail('br-string-short', KEYS.strShort),
  detail('br-string-long', KEYS.strLong),
  detail('br-string-multiline', KEYS.strMultiline),
  detail('br-string-number', KEYS.strNumber),
  detail('br-string-unicode', KEYS.strUnicode),
  detail('br-string-binary', KEYS.strBinary),
  { name: 'br-string-binary-hex', mask: ttlMask, open: openKeyThen(KEYS.strBinary, chooseFormat('HEX')) },
  { name: 'br-string-json-text', mask: ttlMask, open: openKey(KEYS.strJson) },
  { name: 'br-string-json-formatted', mask: ttlMask, open: openKeyThen(KEYS.strJson, chooseFormat('JSON')) },
  {
    name: 'br-string-multiline-edit',
    mask: ttlMask,
    open: openKeyThen(KEYS.strMultiline, async ({ page }) => {
      await page.getByTestId('edit-key-value-btn').click();
      await expect(page.getByPlaceholder('Enter Value')).toBeVisible();
    }),
  },
  detail('br-string-with-ttl', KEYS.strTtl),
];

const COLLECTION_SCREENS: Screen[] = [
  detail('br-hash-small', KEYS.hashSmall),
  detail('br-hash-large', KEYS.hashLarge),
  {
    name: 'br-hash-large-scrolled',
    mask: ttlMask,
    open: openKeyThen(KEYS.hashLarge, async ({ page }) => {
      await page.getByTestId('hash-details').hover();
      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(400);
    }),
  },
  {
    name: 'br-hash-field-search',
    mask: ttlMask,
    open: openKeyThen(KEYS.hashLarge, async ({ page }) => {
      const header = page.getByRole('columnheader', { name: /Field/ });
      await header.getByRole('button').or(header.locator('svg')).first().click();
      await page.getByTestId('search').fill('field-01*');
      await page.keyboard.press('Enter');
      await expect(page.getByText('field-010').first()).toBeVisible();
    }),
  },
  detail('br-list-small', KEYS.listSmall),
  detail('br-list-large', KEYS.listLarge),
  {
    name: 'br-list-large-scrolled',
    mask: ttlMask,
    open: openKeyThen(KEYS.listLarge, async ({ page }) => {
      await page.getByTestId('list-details').hover();
      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(400);
    }),
  },
  detail('br-set-small', KEYS.setSmall),
  detail('br-set-large', KEYS.setLarge),
  detail('br-zset-small', KEYS.zsetSmall),
  detail('br-zset-large', KEYS.zsetLarge),
  {
    name: 'br-zset-sorted-descending',
    mask: ttlMask,
    open: openKeyThen(KEYS.zsetLarge, async ({ page }) => {
      await page.getByRole('button', { name: /Score/ }).click();
      await page.waitForTimeout(400);
    }),
  },
];

const JSON_SCREENS: Screen[] = [
  detail('br-json-small', KEYS.jsonSmall),
  detail('br-json-nested', KEYS.jsonNested),
  detail('br-json-large', KEYS.jsonLarge),
];

const STREAM_SCREENS: Screen[] = [
  detail('br-stream-entries', KEYS.streamEvents),
  detail('br-stream-no-groups', KEYS.streamEmptyGroups),
  {
    name: 'br-stream-consumer-groups',
    mask: ttlMask,
    open: openKeyThen(KEYS.streamEvents, async ({ page }) => {
      await page.getByRole('tab', { name: 'Consumer Groups' }).click();
      await expect(page.getByText('workers').first()).toBeVisible();
    }),
  },
];

const VECTOR_SET_SCREENS: Screen[] = [detail('br-vector-set', KEYS.vectorSet)];

// Actions: header popovers, add and edit forms, and the confirmation before removing an element.
const clickButton =
  (name: string | RegExp) =>
  async ({ page }: ScreenContext): Promise<void> => {
    await page.getByRole('button', { name }).first().click();
  };

const formScreen = (name: string, keyName: string, open: (ctx: ScreenContext) => Promise<void>): Screen => ({
  name,
  mask: ttlMask,
  open: openKeyThen(keyName, open),
});

const ACTION_SCREENS: Screen[] = [
  formScreen('br-hash-add-fields-form', KEYS.hashSmall, clickButton('Add Fields')),
  formScreen('br-list-add-elements-form', KEYS.listSmall, clickButton('Add Elements')),
  formScreen('br-set-add-members-form', KEYS.setSmall, clickButton('Add Members')),
  formScreen('br-zset-add-members-form', KEYS.zsetSmall, clickButton('Add Members')),
  formScreen('br-json-add-field-form', KEYS.jsonSmall, clickButton('Add field')),
  formScreen('br-stream-new-entry-form', KEYS.streamEvents, clickButton('New Entry')),
  formScreen('br-stream-new-group-form', KEYS.streamEvents, async (ctx) => {
    await ctx.page.getByRole('tab', { name: 'Consumer Groups' }).click();
    await clickButton('New Group')(ctx);
  }),
  formScreen('br-hash-remove-field-confirm', KEYS.hashSmall, async ({ page }) => {
    await page.getByTestId('hash-details').getByRole('row').nth(1).hover();
    await page
      .getByTestId('hash-details')
      .getByRole('button', { name: /remove/i })
      .first()
      .click();
    await expect(page.getByText(/will be removed from/)).toBeVisible();
  }),
  formScreen('br-set-remove-member-confirm', KEYS.setSmall, async ({ page }) => {
    await page.getByTestId('set-details').getByRole('row').nth(1).hover();
    await page
      .getByTestId('set-details')
      .getByRole('button', { name: /remove/i })
      .first()
      .click();
    await expect(page.getByText(/will be removed from/)).toBeVisible();
  }),
  formScreen('br-zset-remove-member-confirm', KEYS.zsetSmall, async ({ page }) => {
    await page.getByTestId('zset-details').getByRole('row').nth(1).hover();
    await page
      .getByTestId('zset-details')
      .getByRole('button', { name: /remove/i })
      .first()
      .click();
    await expect(page.getByText(/will be removed from/)).toBeVisible();
  }),
  formScreen('br-list-remove-elements-form', KEYS.listSmall, clickButton('Remove Elements')),
  formScreen('br-hash-edit-field-inline', KEYS.hashSmall, async ({ page }) => {
    const row = page.getByTestId('hash-details').getByRole('row').nth(1);
    await row.hover();
    await row.getByRole('button', { name: /edit/i }).first().click();
  }),
  formScreen('br-zset-edit-score-inline', KEYS.zsetSmall, async ({ page }) => {
    const row = page.getByTestId('zset-details').getByRole('row').nth(1);
    await row.hover();
    await row.getByRole('gridcell').nth(1).click();
  }),
  formScreen('br-key-ttl-edit', KEYS.hashSmall, async ({ page }) => {
    await page.getByTestId('key-ttl-text').click();
    await expect(page.getByRole('textbox', { name: /no limit/i })).toBeVisible();
  }),
  formScreen('br-key-rename-inline', KEYS.renamable, async ({ page }) => {
    await page.getByTestId('key-details-header').getByText(KEYS.renamable, { exact: true }).click();
    await expect(page.getByTestId('key-details-header').getByRole('textbox')).toBeVisible();
  }),
  formScreen('br-key-auto-refresh-popover', KEYS.hashSmall, async ({ page }) => {
    await page.getByTestId('key-auto-refresh-config-btn').click();
    await expect(page.getByRole('dialog').or(page.getByTestId('refresh-rate'))).toBeVisible();
  }),
  formScreen('br-key-full-screen', KEYS.hashLarge, async ({ page }) => {
    await page
      .getByTestId('key-details-header')
      .getByRole('button', { name: /full screen/i })
      .click();
  }),
  {
    name: 'br-add-key-string',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.browserPage.openAddKeyDialog();
      await ctx.browserPage.addKeyDialog.selectKeyType('String');
    },
  },
  {
    name: 'br-add-key-set',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.browserPage.openAddKeyDialog();
      await ctx.browserPage.addKeyDialog.selectKeyType('Set');
    },
  },
  {
    name: 'br-add-key-vector-set',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.browserPage.openAddKeyDialog();
      await ctx.browserPage.addKeyDialog.selectKeyType('Vector Set');
    },
  },
  {
    name: 'br-add-key-string-filled',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.browserPage.openAddKeyDialog();
      await ctx.browserPage.addKeyDialog.selectKeyType('String');
      await ctx.browserPage.addKeyDialog.fillKeyName('new:key:with:a:name');
      await ctx.browserPage.addKeyDialog.fillStringValue('some value');
    },
  },
  {
    name: 'br-add-key-ttl-and-type-dropdown',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.browserPage.openAddKeyDialog();
      await ctx.page.getByTestId('select-key-type').click();
      await expect(ctx.page.getByRole('listbox')).toBeVisible();
    },
  },
  {
    name: 'br-bulk-actions-delete-preview',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.browserPage.keyList.searchKeys('user:00*');
      await ctx.page.getByTestId('btn-bulk-actions').click();
      await expect(ctx.page.getByTestId('bulk-actions-content')).toBeVisible();
    },
  },
  {
    name: 'br-bulk-actions-upload-tab',
    open: async (ctx) => {
      await onBrowser(ctx);
      await ctx.page.getByTestId('btn-bulk-actions').click();
      await ctx.page.getByRole('tab', { name: /upload/i }).click();
    },
  },
];

// Layout and states: empty and missing data, window sizes, panels next to the key list.
const STATE_SCREENS: Screen[] = [
  {
    name: 'br-state-key-removed',
    mutatesData: true,
    mask: ttlMask,
    open: async (ctx) => {
      await openKey(KEYS.removable)(ctx);
      await runCommands(standaloneConfig.host, standaloneConfig.port, BROWSER_DB_INDEX, [['DEL', KEYS.removable]]);
      await ctx.page
        .getByTestId('key-details-header')
        .getByTestId(/refresh-btn/)
        .first()
        .click();
      await expect(ctx.browserPage.noKeySelectedMessage).toBeVisible();
    },
  },
  {
    name: 'br-state-empty-database',
    mutatesData: true,
    open: async (ctx) => {
      await runCommands(standaloneConfig.host, standaloneConfig.port, BROWSER_DB_INDEX, [['FLUSHDB']]);
      await onBrowser(ctx);
      await expect(ctx.browserPage.keyList.emptyDatabasePanel).toBeVisible();
    },
  },
  {
    name: 'br-layout-narrow-window',
    mask: ttlMask,
    open: async (ctx) => {
      await ctx.page.setViewportSize({ width: 1024, height: 700 });
      await openKey(KEYS.hashSmall)(ctx);
    },
  },
  {
    name: 'br-layout-wide-window',
    mask: ttlMask,
    open: async (ctx) => {
      await ctx.page.setViewportSize({ width: 1920, height: 1080 });
      await openKey(KEYS.hashSmall)(ctx);
    },
  },
  {
    name: 'br-layout-panel-resized',
    mask: ttlMask,
    open: async (ctx) => {
      await openKey(KEYS.hashSmall)(ctx);
      const handle = ctx.page.getByRole('separator').first();
      const box = await handle.boundingBox();
      if (!box) throw new Error('Resize handle not found');
      await ctx.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await ctx.page.mouse.down();
      await ctx.page.mouse.move(box.x + 260, box.y + box.height / 2, { steps: 8 });
      await ctx.page.mouse.up();
    },
  },
  {
    name: 'br-layout-redis-tools-open',
    mask: ttlMask,
    open: async (ctx) => {
      await openKey(KEYS.hashSmall)(ctx);
      await ctx.page.getByTestId('redis-tools-trigger').click();
      await expect(ctx.page.getByTestId('redis-tools-panel')).toBeVisible();
    },
  },
  {
    name: 'br-layout-cli-open',
    mask: ttlMask,
    open: async (ctx) => {
      await openKey(KEYS.hashSmall)(ctx);
      await new BottomPanel(ctx.page).openCli();
    },
  },
];

export const BROWSER_SCREENS: Screen[] = [
  ...KEY_LIST_SCREENS,
  ...TREE_SCREENS,
  ...STRING_SCREENS,
  ...COLLECTION_SCREENS,
  ...JSON_SCREENS,
  ...STREAM_SCREENS,
  ...VECTOR_SET_SCREENS,
  ...ACTION_SCREENS,
  ...STATE_SCREENS,
];
