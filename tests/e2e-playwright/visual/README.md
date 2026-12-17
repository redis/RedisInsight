# Visual regression PoC

Compares screenshots of the same screens across two builds of the app, so legacy
styles can be removed without changing how the UI looks.

All images live in `visual/screenshots/` (git-ignored, local dev tool only):

- `baseline/` - the reference images
- `results/<test>/` - `*-expected.png`, `*-actual.png`, `*-diff.png` of failed comparisons
- `css-coverage.json` - output of the coverage spec

Override the baseline folder with `VISUAL_BASELINE_DIR`.

## Flow

1. Check out `main`, start the app (API on 5540, UI on 8080).
2. Capture baselines: `npm run test:visual:update`
3. Check out the cleanup branch, restart the app.
4. Compare: `npm run test:visual`. Diffs land in `visual/screenshots/results/` and the HTML report.

## Summary of failures

After a failing `npm run test:visual`, run `npm run test:visual:summary`. It prints the failed
screens ordered by the share of changed pixels and writes `visual/screenshots/summary/`:

- `<screen>-<theme>.png` - expected, actual and diff side by side, cropped to the changed area and zoomed
- `contact-sheet.png` - every failed screen at a glance, with the changed area boxed
- `summary.json` - the same numbers as data

Pixels count as changed above a per-channel difference of 24, which ignores antialiasing noise.
It reads `visual/screenshots/results/`, so run it before the next test run clears that folder.

## CSS coverage

`npm run test:visual:coverage` walks the same screens and writes
`visual/screenshots/css-coverage.json`: per-stylesheet used vs unused bytes, to pick what to trim. Run it against a production build: the Vite dev server
injects styles from JavaScript, so coverage reports almost nothing there.

## Notes

- Add screens in `screens.ts`; both specs pick them up.
- Hide values that change per run in `mask.css`.
- Compare on the same machine and browser build. Font rendering differs between
  macOS and Linux, so run both sides in one Docker image for CI use.
