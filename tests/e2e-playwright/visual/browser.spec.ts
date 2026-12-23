import path from 'path';
import type { Locator, Page } from '@playwright/test';
import { test, expect, THEMES } from './fixture';
import { BROWSER_SCREENS } from './browser-screens';
import { cleanupBrowserDatabase, reseedBrowserDatabase, seedBrowserDatabase } from './browser-fixture';
import { DatabaseInstance } from 'e2eSrc/types';

const MASK_CSS = path.join(__dirname, 'mask.css');

// Values that change per run: relative times, the metrics that load after first paint and the footer version.
const MASKED_TEXT = (page: Page): Locator[] => [
  page.getByText(/\bago\b/),
  page.getByText('Calculating...'),
  page.getByTestId(/^overview-/),
  page.getByText(/Redis Insight v\d/),
  // "now", "< 1 min" and so on depend on how long the page has been open.
  page.getByTestId(/refresh-message$/),
];

// A second spec, with its own database, for the browser page: many keys of every type and size.
test.describe('Visual > Browser', () => {
  let database: DatabaseInstance;

  test.beforeAll(async ({ apiHelper }) => {
    database = await seedBrowserDatabase(apiHelper);
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.setTheme('SYSTEM');
    await cleanupBrowserDatabase(apiHelper, database.id);
  });

  for (const theme of THEMES) {
    test.describe(`${theme.toLowerCase()} theme`, () => {
      test.beforeAll(async ({ apiHelper }) => {
        await apiHelper.setTheme(theme);
      });

      for (const screen of BROWSER_SCREENS) {
        test(screen.name, async ({ page, screenContext }) => {
          const ctx = screenContext(database.id);
          try {
            await screen.open(ctx);
            await page.waitForLoadState('networkidle');

            await expect(page).toHaveScreenshot(`${screen.name}-${theme.toLowerCase()}.png`, {
              animations: screen.animations ?? 'disabled',
              caret: 'hide',
              // 'css' (the default) would scale the image back down to CSS pixels.
              scale: 'device',
              stylePath: MASK_CSS,
              mask: [...MASKED_TEXT(page), ...(screen.mask?.(page) ?? [])],
            });
          } finally {
            await screen.cleanup?.(ctx);
            if (screen.mutatesData) await reseedBrowserDatabase();
          }
        });
      }
    });
  }
});
