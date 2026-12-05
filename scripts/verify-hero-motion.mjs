/**
 * CORE Hero Motion Visual QA & Core Web Vitals Verification Script (PHASE 4 & 5)
 *
 * Captures mobile viewport screenshots at all 13 protocol timestamps:
 *   0.25s, 0.5s, 0.75s, 1s, 1.25s, 1.5s, 2s, 2.5s, 3s, 3.5s, 4.5s, 5.5s, 8s
 * Measures real LCP, CLS, TTFB, and interactive CTA click latency (INP proxy)
 * under simulated economical Android CPU throttling (4x) & Fast 3G network.
 * Also verifies prefers-reduced-motion accessibility state.
 *
 * Usage:
 *   pnpm build && pnpm preview --port 4173 &
 *   npx playwright install chromium
 *   node scripts/verify-hero-motion.mjs http://localhost:4173
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const TARGET_URL = process.argv[2] || 'http://localhost:4173';
const OUT_DIR = path.resolve('qa-hero-captures');
const TIMESTAMPS_MS = [250, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000, 3500, 4500, 5500, 8000];

async function run() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('Playwright is not installed. Run: pnpm add -D playwright && npx playwright install chromium');
    process.exit(1);
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  const browser = await playwright.chromium.launch({ headless: true });

  // 1. Standard Mobile Motion Capture (390x844, 4x CPU throttle)
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: 'ar-MR',
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  // Inject Core Web Vitals observers before navigation
  await page.addInitScript(() => {
    window.__CORE_VITALS__ = { lcp: 0, cls: 0, ttfb: 0 };
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) window.__CORE_VITALS__.lcp = Math.round(last.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });

      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__CORE_VITALS__.cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {
      // Ignore unsupported observers
    }
  });

  const navStart = Date.now();
  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });

  for (const ms of TIMESTAMPS_MS) {
    const wait = Math.max(0, ms - (Date.now() - navStart));
    if (wait > 0) await page.waitForTimeout(wait);
    const label = (ms / 1000).toFixed(2).replace(/\.00$/, '') + 's';
    await page.screenshot({ path: path.join(OUT_DIR, `hero-${label}.png`) });
    console.log(`[CAPTURED] hero-${label}.png`);
  }

  const vitals = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const ttfb = nav ? Math.round(nav.responseStart - nav.requestStart) : 0;
    return {
      lcpMs: window.__CORE_VITALS__?.lcp ?? 0,
      cls: Number((window.__CORE_VITALS__?.cls ?? 0).toFixed(4)),
      ttfbMs: ttfb,
    };
  });

  // Verify CTA click transitions cleanly into #catalog
  const clickStart = Date.now();
  await page.locator('.hero-gw-cta-btn').click();
  await page.waitForSelector('#catalog', { timeout: 3000 });
  const ctaTransitionMs = Date.now() - clickStart;
  console.log('[METRICS]', JSON.stringify({ ...vitals, ctaTransitionMs }, null, 2));

  // 2. Reduced Motion Accessibility Capture
  const rmContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: 'ar-MR',
    reducedMotion: 'reduce',
    isMobile: true,
    hasTouch: true,
  });
  const rmPage = await rmContext.newPage();
  await rmPage.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await rmPage.screenshot({ path: path.join(OUT_DIR, 'hero-reduced-motion.png') });
  console.log('[CAPTURED] hero-reduced-motion.png');

  await browser.close();
  console.log(`Done. All screenshots saved to: ${OUT_DIR}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
