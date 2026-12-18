import path from 'path';
import { test, expect, THEMES, seedDatabase, cleanupDatabase } from './fixture';
import { SCREENS } from './screens';
import { DatabaseInstance } from 'e2eSrc/types';

const MASK_CSS = path.join(__dirname, 'mask.css');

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
          await screen.open(screenContext(database.id));
          await page.waitForLoadState('networkidle');

          await expect(page).toHaveScreenshot(`${screen.name}-${theme.toLowerCase()}.png`, {
            animations: 'disabled',
            caret: 'hide',
            stylePath: MASK_CSS,
            mask: [
              // Relative times ("9 days ago") and the CPU metric, which loads after the first paint.
              page.getByText(/\bago\b/),
              page.getByText('Calculating...'),
              page.getByTestId(/^overview-/),
              // Settings: the live clock preview and the build version in the footer.
              page.getByTestId('data-preview'),
              page.getByText(/Redis Insight v\d/),
            ],
          });
        });
      }
    });
  }
});
