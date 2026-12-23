/**
 * Summarises failed visual comparisons into images that are easy to read.
 *
 * Reads visual/screenshots/results/<test>/<screen>-<theme>-{expected,actual}.png (written by
 * Playwright) and writes visual/screenshots/summary/:
 *   - <screen>-<theme>.png  expected | actual | diff, cropped to the changed area and zoomed
 *   - contact-sheet.png     every failed screen at a glance, with its changed-pixel share
 *   - summary.json          the same numbers as data
 *
 * Run from tests/e2e-playwright: npm run test:visual:summary
 */
import fs from 'fs';
import path from 'path';
import { chromium } from '@playwright/test';

const SCREENSHOTS_DIR = path.join(process.cwd(), 'visual', 'screenshots');
const RESULTS_DIR = path.join(SCREENSHOTS_DIR, 'results');
const SUMMARY_DIR = path.join(SCREENSHOTS_DIR, 'summary');

// Per-channel difference below which a pixel counts as unchanged (hides antialiasing noise).
const PIXEL_THRESHOLD = 24;
const CROP_PADDING = 24;
const SHEET_COLUMNS = 3;
const SHEET_THUMB_WIDTH = 560;

interface Failure {
  name: string;
  expected: string;
  actual: string;
}

export interface FailureStats {
  name: string;
  changedPixels: number;
  changedPercent: number;
  bbox: { x: number; y: number; width: number; height: number } | null;
  summaryFile: string;
}

interface RenderInput {
  expected: string;
  actual: string;
  name: string;
  threshold: number;
  padding: number;
}

interface RenderOutput {
  composite: string;
  thumb: string;
  changedPixels: number;
  changedPercent: number;
  bbox: FailureStats['bbox'];
  thumbHeight: number;
}

const toDataUrl = (file: string): string => `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`;

const findFailures = (): Failure[] => {
  if (!fs.existsSync(RESULTS_DIR)) return [];
  return fs
    .readdirSync(RESULTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const dir = path.join(RESULTS_DIR, entry.name);
      const files = fs.readdirSync(dir);
      return files
        .filter((file) => file.endsWith('-expected.png'))
        .map((expectedFile) => {
          const name = expectedFile.replace(/-expected\.png$/, '');
          const actualFile = `${name}-actual.png`;
          return files.includes(actualFile)
            ? { name, expected: path.join(dir, expectedFile), actual: path.join(dir, actualFile) }
            : null;
        })
        .filter((failure): failure is Failure => failure !== null);
    })
    .sort((a, b) => a.name.localeCompare(b.name));
};

// Runs inside the browser page: compares the two images and draws the composite and the thumbnail.
const renderInPage = async ({ expected, actual, name, threshold, padding }: RenderInput): Promise<RenderOutput> => {
  const load = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('image failed to load'));
      img.src = src;
    });
  const pixelsOf = (img: HTMLImageElement, width: number, height: number): ImageData => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, width, height);
  };

  const [expectedImg, actualImg] = await Promise.all([load(expected), load(actual)]);
  const width = Math.max(expectedImg.width, actualImg.width);
  const height = Math.max(expectedImg.height, actualImg.height);
  const a = pixelsOf(expectedImg, width, height);
  const b = pixelsOf(actualImg, width, height);

  // Diff layer: faded expected image with changed pixels in red.
  const diff = new ImageData(width, height);
  let changed = 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let i = 0; i < a.data.length; i += 4) {
    const delta = Math.max(
      Math.abs(a.data[i] - b.data[i]),
      Math.abs(a.data[i + 1] - b.data[i + 1]),
      Math.abs(a.data[i + 2] - b.data[i + 2]),
    );
    if (delta > threshold) {
      changed += 1;
      const p = i / 4;
      const x = p % width;
      const y = Math.floor(p / width);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      diff.data.set([230, 30, 30, 255], i);
    } else {
      const faded = (v: number): number => 255 - (255 - v) * 0.25;
      diff.data.set([faded(a.data[i]), faded(a.data[i + 1]), faded(a.data[i + 2]), 255], i);
    }
  }
  const bbox = changed === 0 ? null : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
  const changedPercent = (changed / (width * height)) * 100;

  const asCanvas = (data: ImageData): HTMLCanvasElement => {
    const canvas = document.createElement('canvas');
    canvas.width = data.width;
    canvas.height = data.height;
    (canvas.getContext('2d') as CanvasRenderingContext2D).putImageData(data, 0, 0);
    return canvas;
  };
  const diffCanvas = asCanvas(diff);

  // Composite: three panels cropped to the changed area, zoomed up to 3x.
  const crop = bbox
    ? {
        x: Math.max(bbox.x - padding, 0),
        y: Math.max(bbox.y - padding, 0),
        right: Math.min(bbox.x + bbox.width + padding, width),
        bottom: Math.min(bbox.y + bbox.height + padding, height),
      }
    : { x: 0, y: 0, right: width, bottom: height };
  const cropWidth = crop.right - crop.x;
  const cropHeight = crop.bottom - crop.y;
  const gap = 12;
  const totalWidth = 1800;
  const panelWidth = (totalWidth - gap * 4) / 3;
  const scale = Math.min(panelWidth / cropWidth, 900 / cropHeight, 3);
  const panelHeight = Math.round(cropHeight * scale);
  const headerHeight = 64;
  const labelHeight = 22;

  const composite = document.createElement('canvas');
  composite.width = totalWidth;
  composite.height = headerHeight + labelHeight + panelHeight + gap * 2;
  const ctx = composite.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, composite.width, composite.height);
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(name, gap, 28);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#444444';
  const where = bbox
    ? `changed area ${bbox.width}x${bbox.height} at (${bbox.x}, ${bbox.y}), shown ${scale.toFixed(1)}x`
    : 'no pixels above the threshold';
  ctx.fillText(`${changed} px changed (${changedPercent.toFixed(2)}% of the page) - ${where}`, gap, 52);

  const panels: [string, CanvasImageSource][] = [
    ['EXPECTED (baseline)', expectedImg],
    ['ACTUAL', actualImg],
    ['DIFF (red = changed)', diffCanvas],
  ];
  panels.forEach(([label, source], index) => {
    const x = gap + index * (panelWidth + gap);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(label, x, headerHeight + 14);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      source,
      crop.x,
      crop.y,
      cropWidth,
      cropHeight,
      x,
      headerHeight + labelHeight,
      cropWidth * scale,
      panelHeight,
    );
    ctx.strokeStyle = '#999999';
    ctx.strokeRect(x - 0.5, headerHeight + labelHeight - 0.5, cropWidth * scale + 1, panelHeight + 1);
  });

  // Thumbnail for the contact sheet: the whole diff layer with the changed region boxed.
  const thumbScale = 560 / width;
  const thumbHeight = Math.round(height * thumbScale);
  const thumb = document.createElement('canvas');
  thumb.width = 560;
  thumb.height = thumbHeight;
  const tctx = thumb.getContext('2d') as CanvasRenderingContext2D;
  tctx.drawImage(diffCanvas, 0, 0, 560, thumbHeight);
  if (bbox) {
    tctx.strokeStyle = '#e61e1e';
    tctx.lineWidth = 2;
    tctx.strokeRect(
      bbox.x * thumbScale - 3,
      bbox.y * thumbScale - 3,
      bbox.width * thumbScale + 6,
      bbox.height * thumbScale + 6,
    );
  }

  return {
    composite: composite.toDataURL('image/png'),
    thumb: thumb.toDataURL('image/png'),
    changedPixels: changed,
    changedPercent,
    bbox,
    thumbHeight,
  };
};

const buildSheetInPage = async ({
  items,
  columns,
  thumbWidth,
}: {
  items: { name: string; label: string; thumb: string; height: number }[];
  columns: number;
  thumbWidth: number;
}): Promise<string> => {
  const labelHeight = 40;
  const gap = 12;
  const rows = Math.ceil(items.length / columns);
  const rowHeights = Array.from({ length: rows }, (_, row) =>
    Math.max(...items.slice(row * columns, row * columns + columns).map((item) => item.height)),
  );
  const canvas = document.createElement('canvas');
  canvas.width = columns * (thumbWidth + gap) + gap;
  canvas.height = rowHeights.reduce((sum, h) => sum + h + labelHeight + gap, gap);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let y = gap;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const item = items[row * columns + col];
      if (!item) continue;
      const x = gap + col * (thumbWidth + gap);
      const img = new Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.src = item.thumb;
      });
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(item.name, x, y + 16);
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#444444';
      ctx.fillText(item.label, x, y + 34);
      ctx.drawImage(img, x, y + labelHeight);
      ctx.strokeStyle = '#999999';
      ctx.strokeRect(x - 0.5, y + labelHeight - 0.5, img.width + 1, img.height + 1);
    }
    y += rowHeights[row] + labelHeight + gap;
  }
  return canvas.toDataURL('image/png');
};

const writeDataUrl = (file: string, dataUrl: string): void => {
  fs.writeFileSync(file, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
};

const main = async (): Promise<void> => {
  const failures = findFailures();
  if (failures.length === 0) {
    console.log(
      `No failed comparisons in ${path.relative(process.cwd(), RESULTS_DIR)}. Run npm run test:visual first.`,
    );
    return;
  }

  fs.rmSync(SUMMARY_DIR, { recursive: true, force: true });
  fs.mkdirSync(SUMMARY_DIR, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const stats: FailureStats[] = [];
  const sheetItems: { name: string; label: string; thumb: string; height: number }[] = [];

  try {
    for (const failure of failures) {
      const result = await page.evaluate(renderInPage, {
        expected: toDataUrl(failure.expected),
        actual: toDataUrl(failure.actual),
        name: failure.name,
        threshold: PIXEL_THRESHOLD,
        padding: CROP_PADDING,
      });
      const summaryFile = path.join(SUMMARY_DIR, `${failure.name}.png`);
      writeDataUrl(summaryFile, result.composite);
      stats.push({
        name: failure.name,
        changedPixels: result.changedPixels,
        changedPercent: Number(result.changedPercent.toFixed(3)),
        bbox: result.bbox,
        summaryFile: path.relative(process.cwd(), summaryFile),
      });
      sheetItems.push({
        name: failure.name,
        label: `${result.changedPixels} px (${result.changedPercent.toFixed(2)}%)`,
        thumb: result.thumb,
        height: result.thumbHeight,
      });
    }

    const sheet = await page.evaluate(buildSheetInPage, {
      items: sheetItems,
      columns: SHEET_COLUMNS,
      thumbWidth: SHEET_THUMB_WIDTH,
    });
    writeDataUrl(path.join(SUMMARY_DIR, 'contact-sheet.png'), sheet);
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(SUMMARY_DIR, 'summary.json'), JSON.stringify(stats, null, 2));

  console.log(`\n${stats.length} failed screen(s):\n`);
  [...stats]
    .sort((a, b) => b.changedPercent - a.changedPercent)
    .forEach((s) =>
      console.log(
        `  ${s.changedPercent.toFixed(2).padStart(6)}%  ${String(s.changedPixels).padStart(7)} px  ${s.name}`,
      ),
    );
  console.log(`\nImages: ${path.relative(process.cwd(), SUMMARY_DIR)}/ (contact-sheet.png and one image per screen)\n`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
