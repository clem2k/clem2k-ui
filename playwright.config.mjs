// Visual regression: every design-system preview (and the examples) in dark / light (+ hc for key ones).
// Baselines are produced in the official Playwright image so fonts and anti-aliasing match CI:
//   npm run test:visual:update      (docker, see scripts/visual.sh)
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/visual",
  outputDir: "test-results/visual",
  snapshotPathTemplate: "tests/visual/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  // Under heavy machine load a render can arrive late: generous timeouts, and one retry in CI
  // (a retried pass is reported as "flaky", so it stays visible).
  timeout: 60_000,
  retries: 1,  // also locally: under heavy load (VIPER running other jobs) a capture can come late
  reporter: [["list"]],
  // Rendering is deterministic in the Playwright image (two runs give identical pixels): any visible change must fail.
  expect: { timeout: 15_000, toHaveScreenshot: { maxDiffPixels: 10, threshold: 0.1, animations: "disabled", caret: "hide" } },
  // CK_CHROME=/path/to/chrome: run with another Chromium build (outside the Docker image; pixels may then differ from the baselines)
  use: { launchOptions: process.env.CK_CHROME ? { executablePath: process.env.CK_CHROME } : {}, browserName: "chromium", viewport: { width: 820, height: 200 }, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: "dark" },
});
