// Accessibility-tree snapshots: what a screen reader is given (roles, names, states) for the key widgets.
// Not a substitute for testing with NVDA / Orca / VoiceOver, but any regression in roles or labels fails here.
import { test, expect } from "@playwright/test";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const url = (p) => pathToFileURL(resolve(ROOT, p)).href;
const PAGES = resolve(ROOT, "test-results/aria-pages");
mkdirSync(PAGES, { recursive: true });

// Rendered = React has put something in #root, or in a portal (modals render outside #root); pages without #root (Cover) are static.
const rendered = () => { const r = document.getElementById("root"); return !r || r.childElementCount > 0 || document.body.childElementCount > 2; };
const head = `<link rel="stylesheet" href="${url("dist/clem2k.css")}">
<script src="${url("node_modules/react/umd/react.production.min.js")}"></script>
<script src="${url("node_modules/react-dom/umd/react-dom.production.min.js")}"></script>
<script src="${url("dist/clem2k.js")}"></script>`;

for (const name of ["Dialog", "Menu", "Tabs", "CommandPalette", "Window", "NavBar", "TextField", "Dock", "Toolbar", "Alert", "Table", "SegmentedControl", "Switch"]) {
  test(`aria ${name}`, async ({ page }) => {
    const src = readFileSync(resolve(ROOT, "design-system/previews", name + ".html"), "utf8")
      .replace(/\/_blob\/[0-9a-f]{32}/g, url("assets/logo/logo-transparent.png")).replace("<head>", "<head>" + head);
    const file = resolve(PAGES, name + ".html");
    writeFileSync(file, src);
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(rendered);
    await page.waitForTimeout(150);
    await expect(page.locator("body")).toMatchAriaSnapshot({ name: `${name}.aria.yml` });
  });
}
