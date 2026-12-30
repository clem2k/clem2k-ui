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
for (const name of ["TabBar", "Sheet", "TextField", "Button", "Menu", "Tabs", "Toast", "ToastProvider", "List", "Chip", "SegmentedControl", "Slider", "Dialog"]) {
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

// Phone behaviour that a capture at the default size does not show, on every preview (Cover is a poster, not a component).
async function phone(browser, name, extra = "") {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: "dark" });
  const page = await ctx.newPage();
  const src = blobs(readFileSync(resolve(ROOT, "design-system/previews", name + ".html"), "utf8"))
    .replace("<head>", '<head><meta name="viewport" content="width=device-width, initial-scale=1">' + head + extra).replace("<html>", '<html data-theme="dark">');
  const file = resolve(PAGES, `phone-${name}${extra ? "-200" : ""}.html`);
  writeFileSync(file, src);
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(rendered);
  await page.evaluate(() => document.fonts.ready);
  return { page, ctx };
}

for (const name of previews.filter((n) => n !== "Cover")) {
  test(`phone ${name}: lines never overlap with text at 200%`, async ({ browser }) => {
    const { page, ctx } = await phone(browser, name, "<style>html{font-size:200%}</style>");
    const tight = await page.evaluate(() => [...document.querySelectorAll("body *")]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest("svg,script,style,[hidden]"))
      .map((e) => { const s = getComputedStyle(e); return [e.className || e.localName, parseFloat(s.fontSize), parseFloat(s.lineHeight)]; })
      .filter(([, size, line]) => line < size));
    expect(tight, "[element, font size, line height]").toEqual([]);
    await ctx.close();
  });

  test(`phone ${name}: only the top bar and the TabBar are blurred`, async ({ browser }) => {
    const { page, ctx } = await phone(browser, name);
    const blurred = await page.evaluate(() => [...document.querySelectorAll("body *")]
      .filter((e) => getComputedStyle(e).backdropFilter !== "none" && !e.matches(".ck-nav,.ck-tabbar")).map((e) => e.className));
    expect(blurred).toEqual([]);
    await ctx.close();
  });
}

test("phone Slider: 48px to the touch, and the thumb stays on the end of the filled track", async ({ browser }) => {
  const { page, ctx } = await phone(browser, "Slider");
  const input = page.locator(".ck-slider input").first();
  const box = await input.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(48);
  await page.touchscreen.tap(box.x + box.width * 0.75, box.y + 4);  // top edge of the zone, far from the drawn track
  const { value, min, max } = await input.evaluate((e) => ({ value: +e.value, min: +e.min, max: +e.max }));
  expect((value - min) / (max - min)).toBeGreaterThan(0.65);
  await ctx.close();
});

test("phone Dialog: fits the width of the screen", async ({ browser }) => {
  const { page, ctx } = await phone(browser, "Dialog");
  const b = await page.locator(".ck-dialog").boundingBox();
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(390);
  await ctx.close();
});

for (const [how, dy, closed] of [["down", 300, true], ["up", -200, false]]) {
  test(`phone Sheet: a real swipe ${how} ${closed ? "closes it" : "leaves it open"}`, async ({ browser }) => {
    const { page, ctx } = await phone(browser, "Sheet");
    // the preview is always open: watch where the swipe takes the panel
    await page.evaluate(() => { window.moved = 0; const p = document.querySelector(".ck-sheet"); new MutationObserver(() => { const m = /translateY\(([\d.]+)/.exec(p.style.transform); if (m) window.moved = Math.max(window.moved, +m[1]); }).observe(p, { attributes: true }); });
    const b = await page.locator(".ck-sheet").boundingBox();
    const cdp = await ctx.newCDPSession(page);
    const x = b.x + b.width / 2, y = b.y + 20;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 6; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + (dy * i) / 6 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(100);
    if (closed) expect(await page.evaluate(() => window.moved)).toBeGreaterThan(Math.min(160, b.height / 3)); else expect(await page.evaluate(() => window.moved)).toBe(0);
    await ctx.close();
  });
}
