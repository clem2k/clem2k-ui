import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const url = (p) => pathToFileURL(resolve(ROOT, p)).href;
const PAGES = resolve(ROOT, "test-results/visual-pages");
mkdirSync(PAGES, { recursive: true });

// Rendered = React has put something in #root, or in a portal (modals render outside #root); pages without #root (Cover) are static.
const rendered = () => { const r = document.getElementById("root"); return !r || r.childElementCount > 0 || document.body.childElementCount > 2; };

// Images that live only in the Claude design system (uploads) are swapped for a repo file.
const LOGO = url("assets/logo/logo-transparent.png");
const blobs = (html) => html.replace(/\/_blob\/[0-9a-f]{32}/g, LOGO);

const head = `<link rel="stylesheet" href="${url("dist/clem2k.css")}">
<script src="${url("node_modules/react/umd/react.production.min.js")}"></script>
<script src="${url("node_modules/react-dom/umd/react-dom.production.min.js")}"></script>
<script src="${url("dist/clem2k.js")}"></script>
<style>*{transition:none!important}</style>`;

const previews = readdirSync(resolve(ROOT, "design-system/previews")).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).sort();
const HC = new Set(["Button", "Glass", "Window", "Dialog", "Badge", "TextField", "Alert", "Menu", "Tabs", "NavBar"]);

for (const name of previews) {
  const themes = HC.has(name) ? ["dark", "light", "hc", "kawaii"] : ["dark", "light", "kawaii"];
  for (const theme of themes) {
    test(`${name} · ${theme}`, async ({ page }) => {
      const src = blobs(readFileSync(resolve(ROOT, "design-system/previews", name + ".html"), "utf8"))
        .replace("<head>", "<head>" + head).replace("<html>", `<html data-theme="${theme}">`);
      const file = resolve(PAGES, `${name}-${theme}.html`);
      writeFileSync(file, src);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(pathToFileURL(file).href);
      await page.waitForFunction(rendered);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      expect(errors).toEqual([]);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: true });
    });
  }
}

for (const ex of ["web", "desktop"]) {
  for (const theme of ["dark", "light", "kawaii"]) {
    test(`example ${ex} · ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 860 });
      await page.route(/^https?:\/\//, (route) => route.abort());  // nothing from the network…
      // …except React, which the examples load from jsDelivr: served from node_modules (later routes win).
      await page.route(/cdn\.jsdelivr\.net\/npm\/react(-dom)?@18\.3\.1\/umd\//, (route) => {
        const file = route.request().url().includes("react-dom") ? "react-dom/umd/react-dom.production.min.js" : "react/umd/react.production.min.js";
        return route.fulfill({ path: resolve(ROOT, "node_modules", file), contentType: "text/javascript" });
      });
      await page.goto(url(`examples/${ex}.html`));
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      await expect(page).toHaveScreenshot(`example-${ex}-${theme}.png`);
    });
  }
}

// Phone: touch screen 390 x 844 (pointer: coarse) — 48px touch targets, 16px fields, toasts on the width, sheet at the bottom.
for (const name of ["TabBar", "Sheet", "TextField", "Button", "Menu", "Tabs", "Toast", "ToastProvider", "List", "Chip", "SegmentedControl"]) {
  for (const theme of ["dark", "kawaii"]) {
    test(`mobile ${name} · ${theme}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: "dark" });
      const page = await ctx.newPage();
      const src = blobs(readFileSync(resolve(ROOT, "design-system/previews", name + ".html"), "utf8"))
        .replace("<head>", '<head><meta name="viewport" content="width=device-width, initial-scale=1">' + head).replace("<html>", `<html data-theme="${theme}">`);
      const file = resolve(PAGES, `mobile-${name}-${theme}.html`);
      writeFileSync(file, src);
      await page.goto(pathToFileURL(file).href);
      await page.waitForFunction(rendered);
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), "touch emulation").toBe(true);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      await expect(page).toHaveScreenshot(`mobile-${name}-${theme}.png`);
      await ctx.close();
    });
  }
}
