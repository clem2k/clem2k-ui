#!/usr/bin/env node
// Real screen reader test: Orca (GNOME's screen reader) reads Chromium through AT-SPI, exactly as on Clem's Ubuntu
// desktop, in a virtual display. Each case runs on the React page AND on its vanilla twin; what Orca says must contain
// the expected phrases in both. Linux only: Xvfb, dbus, at-spi2-core, orca (see .gitlab-ci.yml, job screenreader).
//   node tests/screenreader/orca.mjs            (CK_CHROME=… to use another Chromium build)
import { chromium } from "@playwright/test";
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, openSync, readSync, closeSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const OUT = resolve(ROOT, "test-results/orca");
mkdirSync(OUT, { recursive: true });
const url = (p) => pathToFileURL(resolve(ROOT, p)).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LOGO = url("assets/logo/logo-transparent.png");
const base = `<link rel="stylesheet" href="${url("dist/clem2k.css")}">`;
const HEADS = {
  react: base + `<script src="${url("node_modules/react/umd/react.production.min.js")}"></script>
<script src="${url("node_modules/react-dom/umd/react-dom.production.min.js")}"></script><script src="${url("dist/clem2k.js")}"></script>`,
  vanilla: base + `<script src="${url("dist/clem2k-vanilla.js")}" defer></script>`,
};
const DIRS = { react: "design-system/previews", vanilla: "design-system/previews-vanilla" };

// ---- the desktop: X server, session bus, accessibility bus, Orca ----
const DISPLAY = ":" + (90 + Math.floor(Math.random() * 9));
const env = { ...process.env, DISPLAY, LANG: "C.UTF-8", NO_AT_BRIDGE: "0" };
const procs = [];
const bg = (cmd, args, e = env) => { const p = spawn(cmd, args, { env: e, stdio: "ignore" }); procs.push(p); return p; };
bg("Xvfb", [DISPLAY, "-screen", "0", "1280x900x24"]);
await sleep(800);
for (const line of execFileSync("dbus-launch", ["--sh-syntax"], { env }).toString().split("\n")) {
  const m = line.match(/^(\w+)='([^']*)'/);
  if (m) env[m[1]] = m[2];
}
const launcher = ["/usr/libexec/at-spi-bus-launcher", "/usr/lib/at-spi2-core/at-spi-bus-launcher"].find(existsSync);
bg(launcher, ["--launch-immediately"]);
await sleep(800);
const LOG = resolve(OUT, "orca.log");
writeFileSync(LOG, "");
const py = ["/usr/bin/python3.12", "/usr/bin/python3"].find(existsSync);
bg(py, [resolve(import.meta.dirname, "orca-unbuffered.py"), "--replace", "--debug-file=" + LOG]);
await sleep(4000);

let mark = 0;
function speech() {  // phrases Orca said since the last call
  const size = statSync(LOG).size;
  const buf = Buffer.alloc(size - mark);
  const fd = openSync(LOG, "r"); readSync(fd, buf, 0, buf.length, mark); closeSync(fd);
  const end = buf.lastIndexOf(10) + 1;  // whole lines only: Orca may be halfway through writing one
  mark += end;
  return buf.subarray(0, end).toString().split("\n").map((l) => l.match(/SPEECH OUTPUT: '(.*)' \{/)).filter(Boolean).map((m) => m[1]).filter((s) => s && s !== "tab");
}

const browser = await chromium.launch({
  headless: false, env,
  args: ["--force-renderer-accessibility", "--disable-features=Translate,TranslateUI", "--disable-translate", "--lang=fr-FR", "--window-size=1280,900", "--window-position=0,0"],
  ...(process.env.CK_CHROME ? { executablePath: process.env.CK_CHROME } : {}),
});

const keys = (...ks) => async (p) => { for (const k of ks) { await p.keyboard.press(k); await sleep(1200); } };
// [page, steps, phrases Orca must say (substring, case-insensitive; "=…" = exact case, "!…" = must NOT be said)]
const CASES = [
  ["Tabs", keys("Tab", "ArrowRight"), ["aperçu", "page tab", "logs"]],
  ["Menu", keys("Tab", "ArrowDown"), ["Copier", "Ouvrir dans le terminal"]],
  ["Dialog", keys("Tab", "Tab"), ["Supprimer bot-sentinel ?", "Annuler", "Supprimer"]],
  ["Switch", keys("Tab", "Space"), ["Mode sombre forcé"]],
  ["SegmentedControl", keys("Tab", "ArrowRight"), ["Liste", "Grille"]],
  ["Window", keys("Tab", "Tab"), ["Réduire", "Agrandir"]],
  ["Sidebar", keys("Tab", "Tab", "Tab"), ["accueil", "recherche", "homelab", "12 éléments"]],
  ["TextField", keys("Tab", "Tab", "Tab"), ["=Nom d'hôte", "Sans le protocole", "=Port", "port déjà utilisé", "!NOM D'HÔTE"]],
  ["CommandPalette", async (p) => { await p.getByRole("combobox").focus(); await sleep(700); await keys("ArrowDown")(p); }, ["Ouvrir un terminal", "Redémarrer un conteneur"]],
  ["Pagination", keys("Tab", "Tab", "Tab"), ["Page précédente", "Page 1", "Page 4"]],
  ["Toolbar", keys("Tab", "ArrowRight"), ["Nouveau", "Ouvrir"]],
  ["Dock", keys("Tab", "ArrowRight"), ["Terminal (ouvert)", "Code (ouvert)", "!Code. | Code"]],
  ["TabBar", keys("Tab", "Tab", "Tab"), ["accueil", "projets", "messages, 3 nouveaux"]],
  ["Chip", keys("Tab", "Tab"), ["en ligne", "python"]],
  ["List", keys("Tab", "Tab"), ["=traefik,reverse proxy · up,64 Mo", "=nextcloud,fichiers · up,412 Mo", "!traefikreverse"]],
];

const results = [];
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const page = await ctx.newPage();
// warm-up: get the keyboard focus out of the browser's address bar and into web content once
writeFileSync(resolve(OUT, "warmup.html"), '<!doctype html><html lang="fr"><body><button>prêt</button></body></html>');
await page.goto(url("test-results/orca/warmup.html"));
await page.bringToFront();
await sleep(1500);
await page.focus("button");
await sleep(1500);
speech();
for (const [name, steps, expected] of CASES) {
  for (const kind of ["react", "vanilla"]) {
    const html = readFileSync(resolve(ROOT, DIRS[kind], name + ".html"), "utf8").replace(/\/_blob\/[0-9a-f]{32}/g, LOGO)
      .replace("<head>", "<head>" + HEADS[kind]).replace("<html>", '<html lang="fr">');
    const file = resolve(OUT, `${name}-${kind}.html`);
    writeFileSync(file, html);
    await page.goto(pathToFileURL(file).href);
    await page.bringToFront();
    await sleep(3000);
    const onLoad = speech();  // what is announced when the page opens (a modal dialog, for instance)
    await steps(page);
    await sleep(2500);
    const said = speech();
    const has = (list, x) => x.startsWith("=") ? list.some((s) => s.includes(x.slice(1))) : list.some((s) => s.toLowerCase().includes(x.toLowerCase()));
    // a modal dialog is announced as the page opens, and may already have put focus on its first button
    const all = [...onLoad, ...said];
    const missing = expected.filter((x) => x.startsWith("!") ? all.join(" | ").includes(x.slice(1)) : !has(all, x));
    results.push({ name, kind, onLoad, said, missing });
    console.log(`${missing.length ? "FAIL" : "ok  "} ${name.padEnd(17)} ${kind.padEnd(8)} « ${said.join(" | ")} »${missing.length ? "\n     manque : " + missing.join(", ") : ""}`);
  }
}
writeFileSync(resolve(OUT, "transcripts.json"), JSON.stringify(results, null, 2));
await browser.close();
for (const p of procs.reverse()) p.kill();
const failed = results.filter((r) => r.missing.length);
console.log(`\n${results.length - failed.length}/${results.length} lectures Orca conformes (transcriptions : test-results/orca/transcripts.json)`);
process.exit(failed.length ? 1 : 0);
