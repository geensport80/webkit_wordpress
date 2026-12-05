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
const budget = JSON.parse(await readFile('perf-budget.json', 'utf8'));
await mkdir('.verify', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();

await page.addInitScript(() => {
  window.__perf = { lcp: 0, cls: 0, longTasks: 0 };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__perf.lcp = entry.startTime;
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        window.__perf.cls += entry.value;
      }
    }
  }).observe({ type: 'layout-shift', buffered: true });

  new PerformanceObserver((list) => {
    window.__perf.longTasks += list.getEntries().length;
  }).observe({ type: 'longtask', buffered: true });
});

await browser.startTracing(page, {
  path: '.verify/trace.json',
  screenshots: true,
});
await page.goto(baseUrl + budget.page, { waitUntil: 'networkidle' });
await page.mouse.wheel(0, 4000);
await page.waitForTimeout(1500);
await browser.stopTracing();

const cdp = await page.context().newCDPSession(page);
await cdp.send('Performance.enable');
const { metrics } = await cdp.send('Performance.getMetrics');
const heapMetric = metrics.find((metric) => metric.name === 'JSHeapUsedSize');
const heapMB = heapMetric.value / 1048576;

const perf = await page.evaluate(() => window.__perf);
await browser.close();

const report = {
  heapMB: +heapMB.toFixed(1),
  lcpMs: Math.round(perf.lcp),
  cls: +perf.cls.toFixed(3),
  longTasks: perf.longTasks,
};

const fails = [];
if (report.heapMB > budget.maxHeapMB) {
  fails.push(`heap ${report.heapMB} MB > ${budget.maxHeapMB} MB`);
}
if (report.lcpMs > budget.maxLcpMs) {
  fails.push(`LCP ${report.lcpMs} ms > ${budget.maxLcpMs} ms`);
}
if (report.cls > budget.maxCls) {
  fails.push(`CLS ${report.cls} > ${budget.maxCls}`);
}
if (report.longTasks > budget.maxLongTasks) {
  fails.push(`long tasks ${report.longTasks} > ${budget.maxLongTasks}`);
}

await writeFile(
  '.verify/perf.json',
  JSON.stringify({
    baseUrl,
    commit: revision.commit,
    prHeadSha: revision.prHeadSha,
    dirty: revision.dirty,
    report,
    budget,
    fails,
  }, null, 2),
);
console.log(report);

for (const fail of fails) {
  console.error(`FAIL ${fail}`);
}

process.exit(fails.length ? 1 : 0);
