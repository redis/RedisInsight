import fs from 'fs';
import path from 'path';
import { test, seedDatabase, cleanupDatabase } from './fixture';
import { SCREENS } from './screens';
import { DatabaseInstance } from 'e2eSrc/types';

const REPORT_DIR = path.join(__dirname, 'screenshots');

interface SheetUsage {
  url: string;
  totalBytes: number;
  usedBytes: number;
}

/**
 * Walks every screen with CSS coverage on and writes a per-stylesheet usage report.
 * Stylesheets with a low used ratio (e.g. elastic.css) are candidates to trim, then
 * confirmed with the screenshot specs.
 */
test.describe('Visual > CSS coverage', () => {
  let database: DatabaseInstance;

  test.beforeAll(async ({ apiHelper }) => {
    database = await seedDatabase(apiHelper);
  });

  test.afterAll(async ({ apiHelper }) => {
    await cleanupDatabase(apiHelper, database.id);
  });

  test('collect stylesheet usage across screens', async ({ page, screenContext }) => {
    await page.coverage.startCSSCoverage({ resetOnNavigation: false });

    for (const screen of SCREENS) {
      await screen.open(screenContext(database.id));
      await page.waitForLoadState('networkidle');
    }

    const entries = await page.coverage.stopCSSCoverage();
    const usage: SheetUsage[] = entries
      .map((entry) => ({
        url: entry.url,
        totalBytes: entry.text?.length ?? 0,
        usedBytes: entry.ranges.reduce((sum, range) => sum + (range.end - range.start), 0),
      }))
      .sort((a, b) => b.totalBytes - b.usedBytes - (a.totalBytes - a.usedBytes));

    fs.mkdirSync(REPORT_DIR, { recursive: true });
    fs.writeFileSync(path.join(REPORT_DIR, 'css-coverage.json'), JSON.stringify(usage, null, 2));

    for (const { url, totalBytes, usedBytes } of usage.slice(0, 10)) {
      const percent = totalBytes ? Math.round((usedBytes / totalBytes) * 100) : 0;
      console.log(`${percent}% used  ${totalBytes - usedBytes} unused bytes  ${url}`);
    }
  });
});
