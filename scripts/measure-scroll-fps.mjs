/**
 * Mede FPS aproximado durante rolagem simulada.
 * Uso:
 *   node scripts/measure-scroll-fps.mjs [--mobile|--desktop] [url...]
 */
import { chromium, devices } from "playwright";

const DEFAULT_URLS = [
  "http://localhost:3000/",
  "http://localhost:3000/busca",
  "http://localhost:3000/busca?q=Ahri&mode=tags"
];

const SCROLL_MS = 3500;
const WARMUP_MS = 1200;

const PROFILES = {
  mobile: {
    label: "iPhone 13 (Playwright)",
    context: { ...devices["iPhone 13"], reducedMotion: "no-preference" }
  },
  desktop: {
    label: "Desktop Chrome 1920x1080 (Playwright)",
    context: {
      ...devices["Desktop Chrome"],
      viewport: { width: 1920, height: 1080 },
      reducedMotion: "no-preference"
    }
  }
};

const FRAME_BUDGET_60_MS = 16.67;
const FRAME_BUDGET_120_MS = 8.33;

async function measureScrollFps(page) {
  return page.evaluate(
    async ({ scrollMs, warmupMs, frameBudget60, frameBudget120 }) => {
      await new Promise((resolve) => setTimeout(resolve, warmupMs));

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll < 40) {
        return {
          avgFps: null,
          p95FrameMs: null,
          jankFrames60: 0,
          jankFrames120: 0,
          smooth120Pct: null,
          totalFrames: 0,
          note: "Pagina quase sem scroll"
        };
      }

      let totalFrames = 0;
      let jankFrames60 = 0;
      let jankFrames120 = 0;
      let smoothFrames120 = 0;
      const frameDeltas = [];
      let lastTs = performance.now();
      let running = true;

      const rafLoop = () => {
        if (!running) {
          return;
        }

        const now = performance.now();
        const delta = now - lastTs;
        lastTs = now;
        totalFrames += 1;
        frameDeltas.push(delta);

        if (delta > frameBudget60) {
          jankFrames60 += 1;
        }

        if (delta > frameBudget120) {
          jankFrames120 += 1;
        } else {
          smoothFrames120 += 1;
        }

        requestAnimationFrame(rafLoop);
      };

      requestAnimationFrame(rafLoop);

      const start = performance.now();
      while (performance.now() - start < scrollMs) {
        const progress = (performance.now() - start) / scrollMs;
        window.scrollTo(0, maxScroll * progress);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }

      running = false;
      await new Promise((resolve) => requestAnimationFrame(resolve));

      frameDeltas.sort((a, b) => a - b);
      const p95Index = Math.min(frameDeltas.length - 1, Math.floor(frameDeltas.length * 0.95));
      const avgFps = totalFrames / (scrollMs / 1000);

      return {
        avgFps: Math.round(avgFps * 10) / 10,
        p95FrameMs: Math.round(frameDeltas[p95Index] * 10) / 10,
        jankFrames60,
        jankFrames120,
        smooth120Pct: Math.round((smoothFrames120 / Math.max(totalFrames, 1)) * 1000) / 10,
        totalFrames,
        scrollHeight: document.documentElement.scrollHeight,
        viewportHeight: window.innerHeight
      };
    },
    {
      scrollMs: SCROLL_MS,
      warmupMs: WARMUP_MS,
      frameBudget60: FRAME_BUDGET_60_MS,
      frameBudget120: FRAME_BUDGET_120_MS
    }
  );
}

function parseArgs(argv) {
  let profile = "mobile";
  const urls = [];

  for (const arg of argv) {
    if (arg === "--desktop") {
      profile = "desktop";
    } else if (arg === "--mobile") {
      profile = "mobile";
    } else {
      urls.push(arg);
    }
  }

  return { profile, urls: urls.length ? urls : DEFAULT_URLS };
}

async function main() {
  const { profile, urls } = parseArgs(process.argv.slice(2));
  const selected = PROFILES[profile];

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext(selected.context);
  const page = await context.newPage();
  const results = [];

  for (const url of urls) {
    try {
      const response = await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
      if (!response?.ok()) {
        results.push({ url, error: `HTTP ${response?.status() ?? "sem resposta"}` });
        continue;
      }

      const metrics = await measureScrollFps(page);
      results.push({ url, ...metrics });
    } catch (error) {
      results.push({
        url,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  await browser.close();

  console.log(
    JSON.stringify(
      {
        profile,
        device: selected.label,
        scrollMs: SCROLL_MS,
        frameBudget120: FRAME_BUDGET_120_MS,
        results
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
