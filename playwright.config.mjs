// Visual regression: every design-system preview (and the examples) in dark / light (+ hc for key ones).
// Baselines are produced in the official Playwright image so fonts and anti-aliasing match CI:
//   npm run test:visual:update      (docker, see scripts/visual.sh)
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/visual",
  outputDir: "test-results/visual",
  snapshotPathTemplate: "tests/visual/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  reporter: [["list"]],
  // Rendering is deterministic in the Playwright image (two runs give identical pixels): any visible change must fail.
  expect: { toHaveScreenshot: { maxDiffPixels: 10, threshold: 0.1, animations: "disabled", caret: "hide" } },
  use: { browserName: "chromium", viewport: { width: 820, height: 200 }, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: "dark" },
});
