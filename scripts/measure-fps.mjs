import { chromium, devices } from "playwright";

const url = process.argv[2] ?? "http://localhost:3000/cosplayer/sayuri-lly";
const durationMs = Number(process.argv[3] ?? 5000);

async function sampleFps(page, label, action) {
  await page.evaluate(async ({ durationMs: ms }) => {
    await new Promise((resolve) => {
      let frames = 0;
      let start = performance.now();
      let last = start;

      function tick(now) {
        frames += 1;
        last = now;
        if (now - start >= ms) {
          window.__fpsSample = {
            frames,
            durationMs: now - start,
            fps: (frames / (now - start)) * 1000
          };
          resolve();
          return;
        }
        requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }, { durationMs });

  if (action) {
    await action();
  }

  const sample = await page.evaluate(() => window.__fpsSample);
  return { label, ...sample };
}

async function sampleFpsDuringWheelScroll(page, label, durationMs) {
  return page.evaluate(async ({ durationMs: ms, label: sampleLabel }) => {
    return new Promise((resolve) => {
      let frames = 0;
      const start = performance.now();
      let direction = 1;

      const scrollTimer = window.setInterval(() => {
        window.scrollBy({ top: direction * 42, behavior: "auto" });
        const maxScroll = document.body.scrollHeight - window.innerHeight;

        if (window.scrollY <= 0) {
          direction = 1;
        } else if (window.scrollY >= maxScroll - 2) {
          direction = -1;
        }
      }, 16);

      function tick(now) {
        frames += 1;
        if (now - start >= ms) {
          window.clearInterval(scrollTimer);
          resolve({
            label: sampleLabel,
            frames,
            durationMs: now - start,
            fps: (frames / (now - start)) * 1000
          });
          return;
        }
        requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }, { durationMs, label });
}

async function measureLongTasks(page, durationMs) {
  return page.evaluate(async (ms) => {
    return new Promise((resolve) => {
      const longTasks = [];
      let observer;

      try {
        observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            longTasks.push(entry.duration);
          }
        });
        observer.observe({ type: "longtask", buffered: true });
      } catch {
        resolve({ supported: false, count: 0, totalMs: 0, maxMs: 0 });
        return;
      }

      window.setTimeout(() => {
        observer.disconnect();
        resolve({
          supported: true,
          count: longTasks.length,
          totalMs: longTasks.reduce((sum, value) => sum + value, 0),
          maxMs: longTasks.length ? Math.max(...longTasks) : 0
        });
      }, ms);
    });
  }, durationMs);
}

function formatResult(result) {
  return `${result.label}: ${result.fps.toFixed(1)} fps (${result.frames} frames / ${(result.durationMs / 1000).toFixed(2)}s)`;
}

async function runProfile(name, contextOptions) {
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--disable-background-timer-throttling",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--disable-frame-rate-limit"
    ]
  });
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();

  await page.addInitScript(() => {
    Object.defineProperty(document, "visibilityState", { get: () => "visible" });
    Object.defineProperty(document, "hidden", { get: () => false });
  });

  try {
    const response = await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
    if (!response?.ok()) {
      throw new Error(`Failed to load ${url}: HTTP ${response?.status() ?? "unknown"}`);
    }

    await page.waitForSelector("[data-collaborator-theme='sayuri-spirit-blossom']", { timeout: 30_000 });
    await page.waitForTimeout(1500);

    const idle = await sampleFps(page, "idle");
    const scrolling = await sampleFpsDuringWheelScroll(page, "wheel-scroll", durationMs);
    const longTasks = await measureLongTasks(page, durationMs);

    const metrics = await page.evaluate(() => {
      const paints = performance.getEntriesByType("paint");
      const nav = performance.getEntriesByType("navigation")[0];
      return {
        fcp: paints.find((entry) => entry.name === "first-contentful-paint")?.startTime ?? null,
        lcp: null,
        domContentLoaded: nav?.domContentLoadedEventEnd ?? null,
        loadEvent: nav?.loadEventEnd ?? null
      };
    });

    console.log(`\n[${name}] ${url}`);
    console.log(formatResult(idle));
    console.log(formatResult(scrolling));
    if (metrics.fcp != null) {
      console.log(`first-contentful-paint: ${metrics.fcp.toFixed(0)} ms`);
    }
    if (metrics.domContentLoaded != null) {
      console.log(`dom-content-loaded: ${metrics.domContentLoaded.toFixed(0)} ms`);
    }
    if (longTasks.supported) {
      console.log(`long tasks (${durationMs}ms): ${longTasks.count} (max ${longTasks.maxMs.toFixed(0)} ms)`);
    }

    return { name, idle, scrolling, metrics, longTasks };
  } finally {
    await browser.close();
  }
}

const desktop = {
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  isMobile: false
};

const mobile = devices["Pixel 7"];

console.log(`Measuring FPS for ${durationMs}ms samples...`);

const results = await Promise.all([
  runProfile("desktop", desktop),
  runProfile("mobile", mobile)
]);

const desktopIdle = results[0].idle.fps;
const mobileIdle = results[1].idle.fps;
const desktopScroll = results[0].scrolling.fps;
const mobileScroll = results[1].scrolling.fps;

console.log("\nSummary");
console.log(`desktop idle:   ${desktopIdle.toFixed(1)} fps`);
console.log(`desktop scroll: ${desktopScroll.toFixed(1)} fps`);
console.log(`mobile idle:    ${mobileIdle.toFixed(1)} fps`);
console.log(`mobile scroll:  ${mobileScroll.toFixed(1)} fps`);

const grade = (fps) => (fps >= 55 ? "good" : fps >= 40 ? "ok" : "low");
console.log(`\nVerdict: desktop ${grade(desktopIdle)}/${grade(desktopScroll)}, mobile ${grade(mobileIdle)}/${grade(mobileScroll)}`);
