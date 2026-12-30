// Vanilla ⇄ React parity. Every design-system preview has a vanilla twin (design-system/previews-vanilla/<Name>.html);
// both are rendered in the same browser and must give the same pixels and the same accessibility tree, at rest
// (each theme) and after the same interactions (keyboard, hover, menus, dialogs…). No baseline images involved:
// a change to a React component or to the CSS fails here until the vanilla version follows.
import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const url = (p) => pathToFileURL(resolve(ROOT, p)).href;
const PAGES = resolve(ROOT, "test-results/twin-pages");
mkdirSync(PAGES, { recursive: true });
const LOGO = url("assets/logo/logo-transparent.png");
const base = `<link rel="stylesheet" href="${url("dist/clem2k.css")}"><style>*{transition:none!important}</style>`;
const HEADS = {
  react: base + `<script src="${url("node_modules/react/umd/react.production.min.js")}"></script>
<script src="${url("node_modules/react-dom/umd/react-dom.production.min.js")}"></script><script src="${url("dist/clem2k.js")}"></script>`,
  vanilla: base + `<script src="${url("dist/clem2k-vanilla.js")}" defer></script>`,
};
const DIRS = { react: "design-system/previews", vanilla: "design-system/previews-vanilla" };
const previews = readdirSync(resolve(ROOT, DIRS.react)).filter((f) => f.endsWith(".html") && f !== "Cover.html").map((f) => f.slice(0, -5)).sort();
const HC = new Set(["Button", "Glass", "Window", "Dialog", "Badge", "TextField", "Alert", "Menu", "Tabs", "NavBar"]);

async function render(browser, kind, name, theme, viewport, run) {
  const ctx = await browser.newContext({ viewport: viewport || { width: 820, height: 200 }, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: "dark" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const html = readFileSync(resolve(ROOT, DIRS[kind], name + ".html"), "utf8").replace(/\/_blob\/[0-9a-f]{32}/g, LOGO)
    .replace("<head>", "<head>" + HEADS[kind]).replace("<html>", `<html data-theme="${theme}">`);
  const file = resolve(PAGES, `${name}-${theme}-${kind}${run ? "-" + run.id : ""}.html`);
  writeFileSync(file, html);
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.readyState === "complete" && (!document.getElementById("root") || document.getElementById("root").childElementCount > 0 || document.body.childElementCount > 2));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  if (run) { await run.steps(page); await page.waitForTimeout(300); }
  const png = await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" });
  const aria = await page.locator("body").ariaSnapshot();
  return { png, aria, errors, page, ctx };
}

// Pixels that differ (sum of RGB deltas > 24), compared in the browser itself.
async function diff(page, a, b) {
  return page.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { n: Infinity, where: `size ${ia.width}x${ia.height} vs ${ib.width}x${ib.height}` };
    const c = document.createElement("canvas"); c.width = ia.width; c.height = ia.height;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, c.width, c.height).data;
    x.clearRect(0, 0, c.width, c.height); x.drawImage(ib, 0, 0); const db = x.getImageData(0, 0, c.width, c.height).data;
    let n = 0, box = [1e9, 1e9, 0, 0];
    for (let i = 0; i < da.length; i += 4) {
      if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 24) {
        n++; const p = i / 4, X = p % c.width, Y = (p / c.width) | 0;
        box = [Math.min(box[0], X), Math.min(box[1], Y), Math.max(box[2], X), Math.max(box[3], Y)];
      }
    }
    return { n, where: n ? `[${box[0]},${box[1]}]-[${box[2]},${box[3]}]` : "" };
  }, [a.toString("base64"), b.toString("base64")]);
}

async function twin(browser, name, theme, viewport, run) {
  const r = await render(browser, "react", name, theme, viewport, run);
  const v = await render(browser, "vanilla", name, theme, viewport, run);
  try {
    expect(v.errors, "vanilla page errors").toEqual([]);
    expect(v.aria, "accessibility tree").toBe(r.aria);
    const d = await diff(v.page, r.png, v.png);
    if (d.n > 10) {
      writeFileSync(resolve(PAGES, `${name}-${theme}${run ? "-" + run.id : ""}-react.png`), r.png);
      writeFileSync(resolve(PAGES, `${name}-${theme}${run ? "-" + run.id : ""}-vanilla.png`), v.png);
    }
    expect(d.n, `pixels differing from React ${d.where} (captures in test-results/twin-pages)`).toBeLessThanOrEqual(10);
  } finally { await r.ctx.close(); await v.ctx.close(); }
}

test("every component has a vanilla twin and a line in docs/vanilla.md", () => {
  const names = readFileSync(resolve(ROOT, "scripts/build-js.mjs"), "utf8").match(/const names = \[([\s\S]*?)\];/)[1].match(/"(\w+)"/g).map((s) => s.slice(1, -1));
  const doc = readFileSync(resolve(ROOT, "docs/vanilla.md"), "utf8");
  const missing = names.filter((n) => !existsSync(resolve(ROOT, DIRS.vanilla, n + ".html")) || !doc.includes("| " + n + " |"));
  expect(missing, "components without vanilla twin (design-system/previews-vanilla) or docs/vanilla.md row").toEqual([]);
  expect(previews.filter((n) => !existsSync(resolve(ROOT, DIRS.vanilla, n + ".html"))), "previews without vanilla twin").toEqual([]);
});

for (const name of previews) {
  for (const theme of HC.has(name) ? ["dark", "light", "hc", "kawaii"] : ["dark", "light", "kawaii"]) {
    test(`twin ${name} · ${theme}`, async ({ browser }) => { await twin(browser, name, theme); });
  }
}

// Same interactions on both versions.
const keys = (...ks) => async (p) => { for (const k of ks) { await p.keyboard.press(k); await p.waitForTimeout(60); } };
const away = (p) => p.mouse.move(0, 0);
const NAV = { width: 600, height: 300 };
const RUNS = [
  ["Tabs", "keys", keys("Tab", "ArrowRight")],
  ["Tabs", "end", keys("Tab", "End")],
  ["Tabs", "click", async (p) => { await p.getByRole("tab", { name: "réglages" }).click(); await away(p); }],
  ["SegmentedControl", "keys", keys("Tab", "ArrowRight", "Space")],
  ["SegmentedControl", "click", async (p) => { await p.getByRole("radio", { name: "Grille" }).click(); await away(p); }],
  ["Switch", "keys", keys("Tab", "Space")],
  ["Switch", "click", async (p) => { await p.getByText("Notifications").click(); await away(p); }],
  ["Switch", "disabled", async (p) => { await p.getByText("Désactivé").click({ force: true }); await away(p); }],
  ["Menu", "keys", keys("Tab", "ArrowDown", "ArrowDown")],
  ["Menu", "end", keys("Tab", "End")],
  ["Menu", "letter", keys("Tab", "v")],
  ["Menu", "hover", async (p) => { await p.mouse.click(5, 190); await p.getByRole("menuitem", { name: /Verrouiller/ }).hover(); }],
  ["Toolbar", "keys", keys("Tab", "ArrowRight", "ArrowRight")],
  ["Dock", "keys", keys("Tab", "ArrowRight")],
  // Hover effects (tooltips, hover-to-focus in menus) start once the pointer is the input in use, i.e. after a pointer
  // move or press before entering the element (React Aria's rule, mirrored by the vanilla version): move first.
  ["Dock", "hover", async (p) => { await p.mouse.click(5, 190); await p.getByRole("button", { name: "Fichiers" }).hover(); await p.waitForTimeout(900); }],
  ["Tooltip", "hover", async (p) => { await p.mouse.click(5, 190); await p.getByRole("button", { name: "Survole-moi" }).hover(); await p.waitForTimeout(900); }],
  ["Tooltip", "focus", keys("Tab", "Tab")],
  ["NavBar", "menu-click", async (p) => { await p.getByRole("button", { name: "Menu" }).click(); }, NAV],
  ["NavBar", "menu-keys", keys("Tab", "Tab", "Enter"), NAV],
  ["NavBar", "menu-down", keys("Tab", "Tab", "ArrowDown", "ArrowDown"), NAV],
  ["NavBar", "menu-esc", keys("Tab", "Tab", "Enter", "ArrowDown", "Escape"), NAV],
  ["CommandPalette", "filter", async (p) => { await p.getByRole("combobox").fill("log"); await p.keyboard.press("ArrowDown"); }],
  ["CommandPalette", "down", async (p) => { await p.getByRole("combobox").focus(); await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowDown"); }],
  ["CommandPalette", "empty", async (p) => { await p.getByRole("combobox").fill("zzz"); }],
  ["CommandPalette", "hover", async (p) => { await p.getByRole("option", { name: /Nouvelle/ }).hover(); }],
  ["Pagination", "click", async (p) => { await p.getByRole("button", { name: "Page 6" }).click(); await away(p); }],
  ["Dialog", "tab", keys("Tab")],
  ["ToastProvider", "more", async (p) => { await p.getByRole("button", { name: "Notifier" }).click(); await away(p); }],
  ["ToastProvider", "close", async (p) => { await p.getByRole("button", { name: "Fermer la notification" }).first().click(); await away(p); }],
  ["Slider", "keys", keys("Tab", "ArrowRight", "ArrowRight")],
  ["CodeBlock", "copy", async (p) => { await p.getByRole("button", { name: "copier" }).click(); await away(p); }],
  ["Button", "hover", async (p) => { await p.getByRole("button", { name: "Déployer" }).hover(); }],
  ["IconButton", "hover", async (p) => { await p.getByRole("button", { name: "Lancer" }).hover(); }],
  ["RadioGroup", "keys", keys("Tab", "ArrowDown")],
  ["Checkbox", "keys", keys("Tab", "Space", "Tab")],
  ["TextField", "type", async (p) => { await p.getByRole("textbox", { name: "Nom d'hôte" }).fill("vision"); }],
  ["Window", "keys", keys("Tab", "Tab", "Tab", "Tab")],
];
for (const [name, id, steps, viewport] of RUNS) {
  test(`twin ${name} · ${id}`, async ({ browser }) => { await twin(browser, name, "dark", viewport, { id, steps }); });
}

// The example page, written twice: examples/web.html (React) and examples/vanilla.html.
for (const [w, theme] of [[1280, "dark"], [1280, "light"], [1280, "kawaii"], [600, "dark"]]) {
  test(`twin example page · ${w}px ${theme}`, async ({ browser }) => {
    const shots = [];
    for (const file of ["examples/web.html", "examples/vanilla.html"]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: "dark" });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route(/^https?:\/\//, (route) => route.abort());
      await page.route(/cdn\.jsdelivr\.net\/npm\/react(-dom)?@18\.3\.1\/umd\//, (route) => {
        const f = route.request().url().includes("react-dom") ? "react-dom/umd/react-dom.production.min.js" : "react/umd/react.production.min.js";
        return route.fulfill({ path: resolve(ROOT, "node_modules", f), contentType: "text/javascript" });
      });
      await page.goto(url(file));
      await page.waitForFunction(() => document.querySelector(".ck-nav"));
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      expect(errors, file).toEqual([]);
      shots.push({ page, ctx, png: await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" }), aria: await page.locator("body").ariaSnapshot() });
    }
    const [r, v] = shots;
    try {
      expect(v.aria).toBe(r.aria);
      const d = await diff(v.page, r.png, v.png);
      if (d.n > 10) { writeFileSync(resolve(PAGES, `example-${w}-${theme}-react.png`), r.png); writeFileSync(resolve(PAGES, `example-${w}-${theme}-vanilla.png`), v.png); }
      expect(d.n, `pixels differing ${d.where}`).toBeLessThanOrEqual(10);
    } finally { await r.ctx.close(); await v.ctx.close(); }
  });
}
