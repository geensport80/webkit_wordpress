import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolveBaseUrl } from './base-url.mjs';
import { readRevision } from './revision.mjs';

const map = JSON.parse(await readFile('feature-map.json', 'utf8'));
let baseUrl;
let revision;
try {
  baseUrl = resolveBaseUrl(map);
  revision = readRevision();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
await mkdir('.verify/shots', { recursive: true });

const browser = await chromium.launch();
const results = [];

for (const feature of map.features) {
  const page = await browser.newPage({
    viewport: feature.viewport ?? { width: 1440, height: 900 },
  });
  const errors = [];

  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });

  try {
    await page.goto(baseUrl + feature.page, { waitUntil: 'networkidle' });

    for (const step of feature.steps) {
      if (step.click) {
        await page.click(step.click);
      }
      if (step.fill) {
        await page.fill(step.fill.selector, step.fill.value);
      }
      if (step.expectVisible) {
        await page.waitForSelector(step.expectVisible, {
          state: 'visible',
          timeout: 5000,
        });
      }
      if (step.expectHidden) {
        await page.waitForSelector(step.expectHidden, {
          state: 'hidden',
          timeout: 5000,
        });
      }
    }

    if (errors.length > 0) {
      throw new Error(errors.join('\n'));
    }

    results.push({ id: feature.id, ok: true });
  } catch (error) {
    results.push({ id: feature.id, ok: false, error: String(error) });
  } finally {
    await page.screenshot({
      path: `.verify/shots/${feature.id}.png`,
      fullPage: true,
    });
    await page.close();
  }
}

await browser.close();

const failed = results.filter((result) => !result.ok);
const report = {
  ok: failed.length === 0,
  baseUrl,
  commit: revision.commit,
  prHeadSha: revision.prHeadSha,
  dirty: revision.dirty,
  results,
};
await writeFile('.verify/behaviour.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ok: report.ok, failed: failed.length, total: results.length }));

for (const result of failed) {
  console.error(`FAIL ${result.id}: ${result.error}`);
}

process.exit(failed.length ? 1 : 0);
