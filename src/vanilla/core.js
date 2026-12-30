// clem2k vanilla — shared helpers. No framework: light-DOM custom elements that render the same markup as the
// React components (same classes, roles, names, data-* states), so one stylesheet serves both.
import PACKED from "../js/icons.gen.js";

const NS = "http://www.w3.org/2000/svg";
let seq = 0;
export const uid = (p = "ck") => p + "-" + (++seq).toString(36);

/** Create an element: h("div", { class: "x", role: "y", onclick: fn }, child, "text", [more]). */
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true && !k.startsWith("aria-") ? "" : v);
  }
  append(el, kids);
  return el;
}
export function append(el, kids) {
  for (const k of kids.flat(Infinity)) if (k !== undefined && k !== null && k !== false) el.append(k instanceof Node ? k : String(k));
  return el;
}

/** Text shown in capitals by CSS, read as written (see Caps in the React version). */
export const caps = (text) => [h("span", { "aria-hidden": "true" }, text), h("span", { class: "ck-sr" }, text)];

/** Pixel icon as an <svg>: 12x12 grid, size snapped to 12/24/36/48 (same output as the React Icon). */
export function icon(name, size = 24, label) {
  const hex = PACKED[name];
  if (!hex) return null;
  const s = size < 24 ? 12 : Math.round(size / 12) * 12;
  const svg = document.createElementNS(NS, "svg");
  const set = (k, v) => svg.setAttribute(k, v);
  set("class", "ck-icon"); set("width", s); set("height", s); set("viewBox", "0 0 24 24"); set("fill", "currentColor");
  if (label) { set("role", "img"); set("aria-label", label); } else set("aria-hidden", "true");
  for (let y = 0; y < 12; y++) {
    const row = parseInt(hex.slice(y * 3, y * 3 + 3), 16);
    for (let x = 0; x < 12;) {
      if (row & (1 << (11 - x))) {
        const x0 = x;
        while (x < 12 && row & (1 << (11 - x))) x++;
        const r = document.createElementNS(NS, "rect");
        r.setAttribute("x", x0 * 2); r.setAttribute("y", y * 2); r.setAttribute("width", (x - x0) * 2); r.setAttribute("height", 2);
        svg.append(r);
      } else x++;
    }
  }
  return svg;
}
export const iconNames = Object.keys(PACKED);

/* ---------- Interaction states, as React Aria exposes them (the CSS reads data-hovered / data-focus-visible) ---------- */
// Last input used: null (nothing yet), "keyboard" or "pointer" — the same rule as React Aria, so hover and focus
// behave the same in both versions (e.g. hover tooltips and hover-to-focus menus wait for a first pointer use).
let modality = null;
if (typeof document !== "undefined") {
  document.addEventListener("keydown", (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) modality = "keyboard"; }, true);
  for (const t of ["pointerdown", "pointermove", "pointerup", "mousedown", "mousemove"]) document.addEventListener(t, () => { modality = "pointer"; }, true);
}
// Overlays placed before the web fonts arrive are measured with the fallback font: place them again (same as React).
if (typeof document !== "undefined" && document.fonts && document.fonts.addEventListener) {
  document.fonts.addEventListener("loadingdone", () => window.dispatchEvent(new Event("resize")));
}
export const isKeyboard = () => modality === "keyboard";
export const isPointer = () => modality === "pointer";

/** Mirror hover / focus on `el` (or on `target` when the focusable part is inside, e.g. Switch). */
export function track(el, target = el) {
  el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") el.setAttribute("data-hovered", "true"); });
  el.addEventListener("pointerleave", () => el.removeAttribute("data-hovered"));
  target.addEventListener("focus", () => {
    el.setAttribute("data-focused", "true");
    if (modality !== "pointer") el.setAttribute("data-focus-visible", "true");
  });
  target.addEventListener("blur", () => { el.removeAttribute("data-focused"); el.removeAttribute("data-focus-visible"); });
  return el;
}

/** Arrow-key focus movement inside `box` between elements matching `sel` (one Tab stop if `rove`). */
export function arrows(box, sel, o = {}) {
  const vertical = o.orientation === "vertical";
  const items = () => [...box.querySelectorAll(sel)].filter((x) => !x.disabled && x.getAttribute("aria-disabled") !== "true");
  const focus = (x) => {
    if (!x) return;
    if (o.rove) for (const i of items()) i.tabIndex = i === x ? 0 : -1;
    x.focus();
    if (o.onMove) o.onMove(x);
  };
  if (o.rove) { const all = items(); const cur = (o.current && all.find((x) => x.matches(o.current))) || all[0]; all.forEach((x) => { x.tabIndex = x === cur ? 0 : -1; }); }
  box.addEventListener("keydown", (e) => {
    const all = items();
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    const next = vertical ? "ArrowDown" : "ArrowRight", prev = vertical ? "ArrowUp" : "ArrowLeft";
    let t;
    if (e.key === next) t = all[o.wrap ? (i + 1) % all.length : Math.min(i + 1, all.length - 1)];
    else if (e.key === prev) t = all[o.wrap ? (i - 1 + all.length) % all.length : Math.max(i - 1, 0)];
    else if (e.key === "Home") t = all[0];
    else if (e.key === "End") t = all[all.length - 1];
    else return;
    e.preventDefault();
    focus(t);
  });
  return { items, focus };
}

/** Custom element base: renders once its children are parsed (works with the script in <head> or at the end). */
export class CkElement extends HTMLElement {
  connectedCallback() {
    if (this._ck) { if (this.reconnected) this.reconnected(); return; }
    this._ck = true;
    const go = () => { this.render(); this._rendered = true; };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go, { once: true });
    else go();
  }
  /**
   * New items / options / tabs: `el.update(html | nodes)` replaces the source markup (the same you would write inside
   * the tag) and renders again. A menu keeps its trigger.
   */
  update(content) {
    if (this.close) this.close();
    const keep = this.trigger && this.trigger.isConnected ? this.trigger : null;
    let nodes;
    if (typeof content === "string") { const t = document.createElement("template"); t.innerHTML = content; nodes = [...t.content.childNodes]; }
    else nodes = [].concat(content);
    this.replaceChildren(...(keep ? [keep] : []), ...nodes);
    this.render();
  }
  /** Attribute changes after the first render (subclasses list them in observedAttributes and define changed()). */
  attributeChangedCallback(name, old, value) { if (this._rendered && old !== value && this.changed) this.changed(name, value); }
  emit(type, detail) { return this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true })); }
  /** Boolean attribute: present and not "false". */
  flag(name) { const v = this.getAttribute(name); return v !== null && v !== "false"; }
}

export function define(name, cls) { if (!customElements.get(name)) customElements.define(name, cls); }

/** Short-lived data-entering, so the CSS entry animations run (they are off under reduced motion). */
export function entering(el) {
  el.setAttribute("data-entering", "true");
  setTimeout(() => el.removeAttribute("data-entering"), 200);
}

/** Place a floating element next to `anchor`: placement "top" | "bottom" with "start" | "end", 12px from viewport edges. */
export function place(el, anchor, placement = "bottom", offset = 8) {
  const [side, align] = placement.split(" ");
  const r = anchor.getBoundingClientRect();
  const w = el.offsetWidth, hgt = el.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight, pad = 12;
  let top = side === "top" ? r.top - hgt - offset : r.bottom + offset;
  let s = side;
  if (side === "top" && top < pad && r.bottom + offset + hgt <= vh - pad) { top = r.bottom + offset; s = "bottom"; }
  if (side !== "top" && top + hgt > vh - pad && r.top - offset - hgt >= pad) { top = r.top - hgt - offset; s = "top"; }
  let left = align === "end" ? r.right - w : align === "start" ? r.left : r.left + r.width / 2 - w / 2;
  left = Math.max(pad, Math.min(left, vw - w - pad));
  el.style.left = left + window.scrollX + "px";
  // above the anchor: pinned by its bottom edge, like React Aria (a height rounded differently then moves nothing)
  if (s === "top") { el.style.top = "auto"; el.style.bottom = document.documentElement.clientHeight - (r.top - offset + window.scrollY) + "px"; }
  else { el.style.bottom = "auto"; el.style.top = top + window.scrollY + "px"; }
  el.setAttribute("data-placement", s);
}

/** Make everything in <body> but `keep` inert (unreachable by focus, pointer and screen readers). Returns undo(). */
export function isolate(keep) {
  const others = [...document.body.children].filter((x) => x !== keep && !x.hasAttribute("inert"));
  others.forEach((x) => x.setAttribute("inert", ""));
  return () => others.forEach((x) => x.removeAttribute("inert"));
}

/** Visually hidden "Rejeter" button: lets screen-reader users close an overlay without a keyboard (as React Aria does). */
export const dismissButton = (close) => h("div", { class: "ck-sr" }, h("button", { type: "button", "aria-label": "Rejeter", tabindex: "-1", onclick: () => close() }));

/* ---------- Modal layer shared by Dialog and the modal CommandPalette ---------- */
/**
 * Opens `.ck-overlay > .ck-modal > panel` at the end of <body>: the rest of the page becomes inert (focus can't leave,
 * screen readers only see the modal), page scroll is locked, Esc and a click outside close it when dismissable,
 * focus returns to where it was. Returns close().
 */
export function modal(panel, o = {}) {
  const back = document.activeElement;
  const dismissable = o.dismissable !== false;
  const kids = [];
  if (dismissable) kids.push(dismissButton(() => close()));
  kids.push(panel);
  const overlay = h("div", { class: "ck-overlay" + (o.top ? " ck-overlay-top" : "") + (o.sheet ? " ck-overlay-sheet" : "") }, h("div", { class: "ck-modal" }, kids));
  const undo = isolate(overlay);
  const html = document.documentElement, overflow = html.style.overflow;
  html.style.overflow = "hidden";
  const onKey = (e) => { if (e.key === "Escape" && dismissable) { e.preventDefault(); close(); } };
  overlay.addEventListener("keydown", onKey);
  overlay.addEventListener("pointerdown", (e) => { if (dismissable && (e.target === overlay || e.target === overlay.firstChild)) close(); });
  document.body.append(overlay);
  entering(overlay);
  if (o.onOpen) o.onOpen(overlay);
  (panel.querySelector("[autofocus]") || panel).focus();
  let open = true;
  function close() {
    if (!open) return;
    open = false;
    overlay.remove();
    undo();
    html.style.overflow = overflow;
    if (back && back.focus) back.focus();
    if (o.onClose) o.onClose();
  }
  return close;
}
