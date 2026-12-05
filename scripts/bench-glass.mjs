#!/usr/bin/env node
// Glass cost benchmark: scroll a long page under N glass panels and measure frame times.
//   npm run bench:glass   (or: node scripts/bench-glass.mjs --headed, to use the real GPU)
// Measures the rendering work Chromium does while scrolling (paint + raster + compositing, from a trace),
// not the frame rate (capped by vsync). Headless Chromium rasterises on the CPU: absolute numbers are a
// worst case for a machine without GPU acceleration; the ratios between scenarios are what matter.
import { chromium, firefox } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

const ROOT = resolve(import.meta.dirname, "..");
const css = pathToFileURL(resolve(ROOT, "dist/clem2k.css")).href;
const SCENARIOS = [
  ["sans verre", 0, false, ""],
  ["3 panneaux (usage normal : nav, sidebar, toast)", 3, false, ""],
  ["10 panneaux", 10, false, ""],
  ["10 panneaux imbriqués (flou intérieur coupé)", 10, true, ""],
  ["10 panneaux, prefers-reduced-transparency", 10, false, "reduce"],
  ["10 panneaux ck-glass-lite (sans flou)", 10, false, "lite"],
];

function page(n, nested, lite) {
  const panels = Array.from({ length: n }, (_, i) =>
    nested && i > 0 ? "" : `<div class="ck-glass${lite ? " ck-glass-lite" : ""}" style="position:fixed;left:${20 + (i % 5) * 180}px;top:${20 + Math.floor(i / 5) * 200}px;width:160px;height:180px;padding:12px">${nested ? Array.from({ length: n - 1 }, () => '<div class="ck-glass ck-glass-lg" style="height:12px;margin:2px 0"></div>').join("") : "verre"}</div>`).join("");
  const rows = Array.from({ length: 400 }, (_, i) => `<p style="margin:0;padding:6px 16px;border-bottom:1px solid var(--line)">ligne ${i} — ${"texte ".repeat(12)}</p>`).join("");
  return `<!doctype html><html data-theme="dark"><head><link rel="stylesheet" href="${css}"></head><body class="ck-wall">${panels}<main>${rows}</main></body></html>`;
}

// --engines: Chromium AND Firefox with the frame-rate cap removed; the page draws as many frames as it can while
// scrolling, so the time per frame is the rendering cost (no trace needed, so it works in Firefox too).
// WebKit can't lift its 60 fps cap from Playwright: not measured. Add --headed for the real GPU.
if (process.argv.includes("--engines")) {
  const headless = !process.argv.includes("--headed");
  const engines = [
    ["chromium", () => chromium.launch({ headless, args: ["--disable-frame-rate-limit", "--disable-gpu-vsync"], ...(process.env.CK_CHROME ? { executablePath: process.env.CK_CHROME } : {}) })],
    ["firefox", () => firefox.launch({ headless, firefoxUserPrefs: { "layout.frame_rate": 0 } })],
  ];
  console.log("moteur    scénario".padEnd(62), "ms/image  × base");
  for (const [name, launch] of engines) {
    let b;
    try { b = await launch(); } catch (e) { console.log(name.padEnd(9), "indisponible :", e.message.split("\n")[0]); continue; }
    let base0 = 0;
    for (const [label, n, nested, rt] of SCENARIOS) {
      const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
      const file = resolve(mkdtempSync(resolve(tmpdir(), "clem2k-bench-")), "page.html");
      writeFileSync(file, page(n, nested, rt === "lite"));
      await p.goto(pathToFileURL(file).href);
      if (rt === "reduce") await p.addStyleTag({ content: ".ck-glass{background:var(--bg-200);-webkit-backdrop-filter:none;backdrop-filter:none}.ck-glass::before{display:none}" });
      await p.waitForTimeout(300);
      const frames = await p.evaluate((ms) => new Promise((done) => {
        let n = 0; const end = performance.now() + ms;
        (function step(t) {
          n++; window.scrollBy(0, 12);
          if (window.scrollY + innerHeight >= document.body.scrollHeight - 5) window.scrollTo(0, 0);
          if (t < end) requestAnimationFrame(step); else done(n);
        })(performance.now());
      }), 3000);
      const per = 3000 / frames;
      if (!base0) base0 = per;
      console.log(name.padEnd(9), label.padEnd(52), per.toFixed(2).padStart(8), (per / base0).toFixed(1).padStart(6));
      await p.close();
    }
    await b.close();
  }
  process.exit(0);
}

// Main-thread frame work + compositor draw (where backdrop-filter blur is applied).
const RENDER = new Set(["ProxyMain::BeginMainFrame", "Display::DrawAndSwap"]);
const browser = await chromium.launch({ headless: !process.argv.includes("--headed") });
console.log("scénario".padEnd(52), "rendu ms/s  × base  (1000 ms/s = un cœur plein)");
let base = 0;
for (const [label, n, nested, rt] of SCENARIOS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const file = resolve(mkdtempSync(resolve(tmpdir(), "clem2k-bench-")), "page.html");
  writeFileSync(file, page(n, nested, rt === "lite"));  // a file:// page, so the file:// stylesheet is allowed to load
  await p.goto(pathToFileURL(file).href);
  if (!(await p.evaluate(() => getComputedStyle(document.body).backgroundImage.includes("gradient")))) throw new Error("clem2k.css not loaded");
  if (rt === "reduce") await p.addStyleTag({ content: ".ck-glass{background:var(--bg-200);-webkit-backdrop-filter:none;backdrop-filter:none}.ck-glass::before{display:none}" });
  await p.waitForTimeout(300);
  await browser.startTracing(p, { categories: ["devtools.timeline", "cc", "gpu", "viz"] });
  const ms = 3000;
  await p.evaluate((ms) => new Promise((done) => {
    const end = performance.now() + ms;
    (function step(t) {
      window.scrollBy(0, 12);
      if (window.scrollY + innerHeight >= document.body.scrollHeight - 5) window.scrollTo(0, 0);
      if (t < end) requestAnimationFrame(step); else done();
    })(performance.now());
  }), ms);
  const trace = JSON.parse((await browser.stopTracing()).toString());
  const busy = trace.traceEvents.filter((e) => RENDER.has(e.name) && e.ph === "X").reduce((a, e) => a + (e.dur || 0), 0) / 1000;
  const perSec = busy / (ms / 1000);
  if (!base) base = perSec;
  console.log(label.padEnd(52), perSec.toFixed(0).padStart(10), (perSec / base).toFixed(1).padStart(7));
  await ctx.close();
}
await browser.close();
