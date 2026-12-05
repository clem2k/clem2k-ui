// Type check of the vanilla API (npm test runs tsc on this file).
import { init, toast, icon, tooltip, validate } from "../../src/vanilla/clem2k-vanilla";

init();
const id: string = toast("Sauvegarde terminée.", { tone: "ok", action: { label: "Voir", onClick: () => {} }, duration: 3000 });
const svg = icon("bot", 24, "bot");
if (svg) document.body.append(svg);
const menu = document.querySelector("ck-menu");
menu?.update('<ck-item value="a">A</ck-item>');
menu?.addEventListener("ck-action", (e) => console.log(e.detail.value, id));
const tabs = document.createElement("ck-tabs");
tabs.select("logs");
const sw = document.querySelector("ck-switch");
if (sw) sw.checked = !sw.checked;
document.querySelector("ck-dialog")?.show();
const btn = document.querySelector("button");
if (btn) tooltip(btn, "Ctrl K", { placement: "bottom" });
const input = document.querySelector("input");
if (input) validate(input);
window.clem2kVanilla.toast("ok");
