import path from 'path';
import type { Locator, Page } from '@playwright/test';
import { test, expect, THEMES, seedDatabase, cleanupDatabase } from './fixture';
import { SCREENS } from './screens';
import { DatabaseInstance } from 'e2eSrc/types';

const MASK_CSS = path.join(__dirname, 'mask.css');

// Values that change per run: relative times, the CPU metric that loads after first paint,
// the settings clock preview and the build version in the footer.
const MASKED_TEXT = (page: Page): Locator[] => [
  page.getByText(/\bago\b/),
  page.getByText('Calculating...'),
  page.getByTestId(/^overview-/),
  page.getByTestId('data-preview'),
  page.getByText(/Redis Insight v\d/),
];

test.describe('Visual > Screens', () => {
  let database: DatabaseInstance;

  test.beforeAll(async ({ apiHelper }) => {
    database = await seedDatabase(apiHelper);
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.setTheme('SYSTEM');
    await cleanupDatabase(apiHelper, database.id);
  });

  for (const theme of THEMES) {
    test.describe(`${theme.toLowerCase()} theme`, () => {
      test.beforeAll(async ({ apiHelper }) => {
        await apiHelper.setTheme(theme);
      });

      for (const screen of SCREENS) {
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
          }
        });
      }
    });
  }
});
