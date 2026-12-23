import fs from 'fs';
import path from 'path';
import { test, expect } from '@playwright/test';
import { SCREENS, SKIPPED_ROUTES } from './screens';

const ROUTES_DIR = path.join(
  __dirname,
  '..',
  '..',
  '..',
  'redisinsight',
  'ui',
  'src',
  'components',
  'main-router',
  'constants',
);
const PAGES_REFERENCE = /Pages\.(\w+)/g;

const collectFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectFiles(full);
    return full.endsWith('.ts') ? [full] : [];
  });

// Reads the UI router config as text; the e2e package never imports UI code.
const readRouterRoutes = (): string[] => {
  const routes = new Set<string>();
  collectFiles(ROUTES_DIR).forEach((file) => {
    for (const match of fs.readFileSync(file, 'utf8').matchAll(PAGES_REFERENCE)) routes.add(match[1]);
  });
  return [...routes].sort();
};

test('every router route has a screen or a documented skip', () => {
  const covered = new Set([...SCREENS.flatMap((screen) => screen.routes ?? []), ...Object.keys(SKIPPED_ROUTES)]);
  const missing = readRouterRoutes().filter((route) => !covered.has(route));
  expect(missing, `Routes without a screen or a skip reason: ${missing.join(', ')}`).toEqual([]);
});
