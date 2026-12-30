// clem2k vanilla — the interactive components as light-DOM custom elements.
// Each one reads its attributes and children once, then renders the same markup as its React twin.
import { h, caps, icon, uid, track, arrows, CkElement, define, entering, place, modal, isKeyboard, isPointer, isolate, dismissButton } from "./core.js";
import { closeOnBack, swipeToClose } from "../shared/overlay-gestures.js";

const TONE = { ok: "[ok]", warn: "[warn]", info: "[info]", err: "[err]" };
const TICON = { ok: "check", warn: "warning", info: "info", err: "error" };
const opt = (el) => ({ value: el.getAttribute("value") ?? el.textContent.trim(), label: el.getAttribute("label") ?? el.textContent.trim() });

/** <ck-icon name="bot" size="24" label="…"> → the <svg> itself (the tag is replaced). */
class CkIcon extends HTMLElement {
  connectedCallback() {
    const svg = icon(this.getAttribute("name"), Number(this.getAttribute("size") || 24), this.getAttribute("label"));
    if (!svg) return;
    if (this.className) svg.classList.add(...this.className.split(/\s+/).filter(Boolean));
    if (this.getAttribute("color")) svg.style.color = this.getAttribute("color");
    this.replaceWith(svg);
  }
}

/** <ck-tabs label value><ck-tab value label>panel</ck-tab>…</ck-tabs>; arrows / Home / End; "ck-change" {value}. */
class CkTabs extends CkElement {
  static get observedAttributes() { return ["value"]; }
  changed(_, v) { if (v !== this.value) this.select(v, true); }
  render() {
    const id = uid("tabs");
    const defs = [...this.children].filter((c) => c.localName === "ck-tab").map((c) => ({ ...opt(c), node: c }));
    defs.forEach((d) => { d.label = d.node.getAttribute("label") || d.value; });
    this.value = this.getAttribute("value") || (defs[0] && defs[0].value);
    const list = h("div", { class: "ck-tabs", role: "tablist", "aria-label": this.getAttribute("label") || "Onglets", "aria-orientation": "horizontal" });
    const root = h("div", { class: ("ck-tabs-root " + this.className).trim() }, list);
    this._tabs = defs.map((d, i) => {
      const tab = track(h("div", { class: "ck-tab", role: "tab", id: `${id}-t${i}`, "aria-controls": `${id}-p${i}` }, d.label));
      const panel = h("div", { class: "ck-tabpanel", role: "tabpanel", id: `${id}-p${i}`, "aria-labelledby": `${id}-t${i}`, tabindex: "0" }, ...d.node.childNodes);
      track(panel);
      tab.addEventListener("click", () => this.select(d.value));
      list.append(tab); root.append(panel);
      return { tab, panel, value: d.value };
    });
    arrows(list, ".ck-tab", { wrap: true, onMove: (t) => this.select(this._tabs.find((x) => x.tab === t).value) });
    this.replaceChildren(root);
    this.select(this.value, true);
  }
  select(value, silent) {
    this.value = value;
    for (const t of this._tabs) {
      const on = t.value === value;
      t.tab.setAttribute("aria-selected", on); t.tab.tabIndex = on ? 0 : -1; t.panel.hidden = !on;
      if (on) t.tab.setAttribute("data-selected", "true"); else t.tab.removeAttribute("data-selected");
    }
    if (!silent) this.emit("ck-change", { value });
  }
}

/** <ck-segmented label value><option value>Liste</option>…</ck-segmented>: exclusive choice, glass pill. */
class CkSegmented extends CkElement {
  static get observedAttributes() { return ["value"]; }
  changed(_, v) { if (v !== this.value) this.select(v, true); }
  render() {
    const opts = [...this.querySelectorAll("option")].map(opt);
    this.value = this.getAttribute("value") || (opts[0] && opts[0].value);
    const box = h("div", { class: ("ck-glass ck-glass-pill ck-seg " + this.className).trim(), role: "radiogroup", "aria-label": this.getAttribute("label"), "aria-orientation": "horizontal" });
    this._btns = opts.map((o) => {
      const b = track(h("button", { type: "button", role: "radio", "data-value": o.value }, o.label));
      b.addEventListener("click", () => this.select(o.value));
      box.append(b);
      return b;
    });
    arrows(box, "button");
    this.replaceChildren(box);
    this.select(this.value, true);
  }
  select(value, silent) {
    this.value = value;
    for (const b of this._btns) {
      const on = b.dataset.value === value;
      b.setAttribute("aria-checked", on);
      if (on) b.setAttribute("data-selected", "true"); else b.removeAttribute("data-selected");
    }
    if (!silent) this.emit("ck-change", { value });
  }
}

/** <ck-switch checked disabled name value>Libellé</ck-switch>: a real checkbox with role="switch" (submits with forms). */
class CkSwitch extends CkElement {
  render() {
    const input = h("input", { type: "checkbox", role: "switch", name: this.getAttribute("name"), value: this.getAttribute("value"), disabled: this.flag("disabled") });
    input.checked = this.flag("checked");
    const label = h("label", { class: ("ck-switch " + this.className).trim() }, h("span", { class: "ck-sr" }, input), h("span", { class: "ck-switch-track", "aria-hidden": "true" }), ...this.childNodes);
    if (input.disabled) label.setAttribute("data-disabled", "true");
    track(label, input);
    const sync = () => { if (input.checked) label.setAttribute("data-selected", "true"); else label.removeAttribute("data-selected"); };
    input.addEventListener("change", () => { sync(); this.emit("ck-change", { checked: input.checked }); });
    sync();
    this.input = input;
    this.replaceChildren(label);
  }
  get checked() { return this.input ? this.input.checked : this.flag("checked"); }
  set checked(v) { if (this.input) { this.input.checked = !!v; this.input.dispatchEvent(new Event("change")); } }
}

/** <ck-toolbar label> buttons, <hr> separators </ck-toolbar>: floating glass bar, arrow keys, one Tab stop. */
class CkToolbar extends CkElement {
  render() {
    const bar = h("div", { class: ("ck-glass ck-glass-pill ck-toolbar " + this.className).trim(), role: "toolbar", "aria-label": this.getAttribute("label"), "aria-orientation": "horizontal" });
    for (const c of [...this.childNodes]) bar.append(c.localName === "hr" ? h("div", { role: "separator", "aria-orientation": "vertical", class: "ck-toolbar-sep" }) : c);
    arrows(bar, "button, a[href], input, select", { rove: true });
    this.replaceChildren(bar);
  }
}

/** Tooltip behaviour for any trigger: shows after `delay` on hover, at once on keyboard focus; Esc hides it. */
export function tooltip(trigger, content, o = {}) {
  const id = uid("tip");
  let tip = null, timer = 0;
  const follow = () => tip && place(tip, trigger, o.placement || "top", 8);
  const show = () => {
    clearTimeout(timer);
    if (tip) return;
    addEventListener("scroll", follow, true); addEventListener("resize", follow);
    const text = typeof content === "function" ? content() : content;
    // a tooltip that only repeats the trigger's name is shown but not read a second time
    const name = trigger.getAttribute("aria-label") || trigger.textContent.trim();
    const body = o.hidden || (typeof text === "string" && name && name.startsWith(text)) ? h("span", { "aria-hidden": "true" }, text) : text;
    tip = h("div", { id, class: "ck-glass ck-glass-lg ck-tooltip", role: "tooltip", style: "position:absolute;z-index:100000;left:0;top:0" }, body);
    document.body.append(tip);
    place(tip, trigger, o.placement || "top", 8);
    entering(tip);
    trigger.setAttribute("aria-describedby", id);
  };
  const hide = () => {
    clearTimeout(timer);
    if (!tip || o.open) return;
    removeEventListener("scroll", follow, true); removeEventListener("resize", follow);
    tip.remove(); tip = null; trigger.removeAttribute("aria-describedby");
  };
  trigger.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && isPointer()) timer = setTimeout(show, o.delay ?? 600); });
  trigger.addEventListener("pointerleave", hide);
  trigger.addEventListener("focus", () => { if (isKeyboard()) show(); });
  trigger.addEventListener("blur", hide);
  trigger.addEventListener("pointerdown", hide);
  trigger.addEventListener("keydown", (e) => { if (e.key === "Escape" && tip) { e.stopPropagation(); hide(); } });
  // touch screens have no hover: a long press (500 ms) shows the tooltip for 2.5 s
  let press = 0;
  trigger.addEventListener("touchstart", () => { press = setTimeout(() => { show(); timer = setTimeout(() => { if (!o.open) { const keep = o.open; o.open = false; hide(); o.open = keep; } }, 2500); }, 500); }, { passive: true });
  trigger.addEventListener("touchend", () => clearTimeout(press));
  trigger.addEventListener("touchmove", () => clearTimeout(press), { passive: true });
  if (o.open) requestAnimationFrame(show);
  return { show, hide };
}

/** <ck-tooltip content="Redémarrer" delay placement open><button…></ck-tooltip> */
class CkTooltip extends CkElement {
  render() {
    const t = this.firstElementChild;
    if (t) this._tip = tooltip(t, () => this.getAttribute("content"), { delay: Number(this.getAttribute("delay") || 600), placement: this.getAttribute("placement") || "top", open: this.flag("open") });
  }
}

/** <ck-dock label><ck-dock-item label icon current></ck-dock-item>… <hr> …</ck-dock>; "ck-action" {label}. */
class CkDock extends CkElement {
  render() {
    const bar = h("div", { class: ("ck-glass ck-dock " + this.className).trim(), role: "toolbar", "aria-label": this.getAttribute("label") || "Dock", "aria-orientation": "horizontal" });
    for (const c of [...this.children]) {
      if (c.localName === "hr") { bar.append(h("div", { role: "separator", "aria-orientation": "vertical", class: "ck-dock-sep" })); continue; }
      const label = c.getAttribute("label"), cur = c.hasAttribute("current");
      const b = track(h("button", { type: "button", class: "ck-dock-btn", "aria-label": label + (cur ? " (ouvert)" : ""), "data-current": cur }, icon(c.getAttribute("icon"), 24)));
      b.addEventListener("click", () => this.emit("ck-action", { label }));
      tooltip(b, label, { hidden: true });
      bar.append(b);
    }
    arrows(bar, ".ck-dock-btn", { rove: true });
    this.replaceChildren(bar);
  }
}

/**
 * <ck-menu label placement><button slot="trigger">…</button><ck-item value icon shortcut danger disabled href>Libellé</ck-item> <hr> …</ck-menu>
 * Without a trigger the menu is inline. Arrows, Home/End, first letter, Enter/Space, Esc; "ck-action" {value}.
 */
class CkMenu extends CkElement {
  render() {
    const trigger = this.querySelector(':scope > [slot="trigger"]');
    const menu = h("div", { class: ("ck-glass ck-glass-lg ck-menu " + (trigger ? "" : this.className)).trim(), role: "menu", "aria-label": this.getAttribute("label") || "Menu", tabindex: "0" });
    for (const c of [...this.children]) {
      if (c === trigger) continue;
      if (c.localName === "hr") { menu.append(h("div", { role: "separator", class: "ck-menu-sep" })); continue; }
      if (c.localName !== "ck-item") continue;
      const label = c.textContent.trim(), value = c.getAttribute("value") || label, href = c.getAttribute("href"), dis = c.hasAttribute("disabled");
      const it = track(h(href ? "a" : "div", { class: "ck-menu-item" + (c.hasAttribute("danger") ? " is-danger" : ""), role: "menuitem", tabindex: "-1", href,
        "aria-disabled": dis ? "true" : null, "data-disabled": dis ? "true" : null, "data-value": value },
        c.getAttribute("icon") ? icon(c.getAttribute("icon"), 12) : h("span", { class: "ck-menu-noicon" }),
        h("span", { class: "ck-menu-label" }, label),
        c.getAttribute("shortcut") && h("kbd", { dir: "ltr", class: "ck-kbd" }, c.getAttribute("shortcut"))));
      // hover moves focus once the pointer is the input in use (React Aria does the same)
      it.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && isPointer() && !dis) it.focus(); });
      it.addEventListener("click", (e) => { if (dis) { e.preventDefault(); return; } this.act(it); });
      menu.append(it);
    }
    const nav = arrows(menu, ".ck-menu-item", { orientation: "vertical" });
    this._nav = nav;
    menu.addEventListener("focus", (e) => { if (e.target === menu && !this._quiet) nav.focus(nav.items()[0]); });
    menu.addEventListener("keydown", (e) => {
      const cur = document.activeElement;
      if ((e.key === "Enter" || e.key === " ") && cur && cur.classList.contains("ck-menu-item")) { e.preventDefault(); if (cur.getAttribute("aria-disabled") !== "true") { if (cur.href) cur.click(); else this.act(cur); } }
      else if (e.key === "Escape" && this._close) { e.preventDefault(); this._close(true); }
      else if (e.key === "Tab" && this._close) this._close(false);
      else if (e.key.length === 1 && /\S/.test(e.key)) {
        const all = nav.items(), i = all.indexOf(cur);
        const hit = [...all.slice(i + 1), ...all.slice(0, i + 1)].find((x) => x.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
        if (hit) nav.focus(hit);
      }
    });
    this.menu = menu;
    if (!trigger) { this.replaceChildren(menu); return; }
    this.trigger = trigger;
    if (!trigger.id) trigger.id = uid("mt");
    menu.id = uid("menu");
    menu.setAttribute("aria-labelledby", trigger.id);
    trigger.setAttribute("aria-haspopup", "true"); trigger.setAttribute("aria-expanded", "false");
    if (!trigger._ckMenu) {  // once, even if update() renders again
      trigger._ckMenu = true;
      // a click opens with focus on the menu, Enter / Space / arrows put it on an item (as React Aria does)
      trigger.addEventListener("click", () => (this._close ? this._close(true) : this.open(isKeyboard() ? "first" : null)));
      trigger.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); this.open(e.key === "ArrowDown" ? "first" : "last"); } });
    }
    this.replaceChildren(trigger);
  }
  act(it) {
    this.emit("ck-action", { value: it.dataset.value });
    if (this._close) this._close(true);
  }
  /** Open the popover menu: focus on the first / last item, or on the menu itself (where = null). */
  open(where = "first") {
    if (this._close || !this.trigger) return;
    const close = (refocus) => this._close && this._close(refocus);
    const pop = h("div", { class: "ck-popover", role: "dialog", tabindex: "-1", "aria-labelledby": this.trigger.id, style: "position:absolute;z-index:100000;left:0;top:0" },
      dismissButton(() => close(true)), this.menu, dismissButton(() => close(true)));
    document.body.append(pop);
    place(pop, this.trigger, this.getAttribute("placement") || "bottom end", 8);
    entering(pop);
    const undo = isolate(pop);  // modal, like React Aria's popover: the page behind is inert until it closes
    this.trigger.setAttribute("aria-expanded", "true");
    this.trigger.setAttribute("aria-controls", this.menu.id);
    const all = this._nav.items();
    if (where) this._nav.focus(where === "last" ? all[all.length - 1] : all[0]);
    else { this._quiet = true; this.menu.focus(); this._quiet = false; }
    const outside = (e) => { if (!pop.contains(e.target)) close(false); };
    const follow = () => place(pop, this.trigger, this.getAttribute("placement") || "bottom end", 8);
    document.addEventListener("pointerdown", outside, true);
    addEventListener("scroll", follow, true); addEventListener("resize", follow);
    this._close = (refocus) => {
      document.removeEventListener("pointerdown", outside, true);
      removeEventListener("scroll", follow, true); removeEventListener("resize", follow);
      undo();
      pop.remove();
      this.trigger.removeAttribute("aria-controls");
      this._close = null;
      this.trigger.setAttribute("aria-expanded", "false");
      if (refocus) this.trigger.focus();
    };
  }
  close() { if (this._close) this._close(true); }
}

/**
 * <ck-dialog id heading role="alertdialog" label dismissable="false" open> contenu <div slot="actions">…</div></ck-dialog>
 * Open with the `open` attribute, el.show(), or any <button data-ck-dialog="id">; [data-ck-close] inside closes it.
 */
class CkDialog extends CkElement {
  static get observedAttributes() { return ["open"]; }
  render() {
    // `role` configures the panel (dialog | alertdialog): it must not stay on the tag, which would become a second dialog
    this._role = this.getAttribute("role") || "dialog";
    this.removeAttribute("role");
    const actions = this.querySelector(':scope > [slot="actions"]');
    if (actions) actions.remove();
    this._actions = actions;
    this._body = [...this.childNodes];
    this.replaceChildren();
    if (this.flag("open")) this.show();
  }
  attributeChangedCallback() { if (!this._body) return; if (this.flag("open")) this.show(); else this.close(); }
  update(content) { const t = document.createElement("template"); if (typeof content === "string") t.innerHTML = content; this._body = typeof content === "string" ? [...t.content.childNodes] : [].concat(content); }
  show() {
    if (this._closeFn || this._opening || !this._body) return;
    this._opening = true;
    if (!this.flag("open")) this.setAttribute("open", "");
    this._opening = false;
    const hid = uid("dlg");
    const heading = this.getAttribute("heading");
    const sheet = this.flag("sheet"), dismissable = this.getAttribute("dismissable") !== "false";
    const panel = h("section", { class: "ck-glass ck-dialog" + (sheet ? " ck-sheet" : ""), role: this._role, tabindex: "-1",
      "aria-labelledby": heading ? hid : null, "aria-label": heading ? null : this.getAttribute("label") || "Boîte de dialogue" },
      sheet && dismissable && h("button", { type: "button", class: "ck-btn ck-iconbtn ck-btn-ghost ck-btn-sm ck-sheet-close", "aria-label": "Fermer", "data-ck-close": "" }, icon("close", 12)),
      heading && h("h2", { id: hid, class: "ck-dialog-title" }, heading),
      h("div", { class: "ck-dialog-body" }, this._body),
      this._actions && h("div", { class: "ck-dialog-actions" }, ...this._actions.childNodes));
    panel.addEventListener("click", (e) => { if (e.target.closest("[data-ck-close]")) this.close(); });
    this._panel = panel;
    this._closeFn = modal(panel, { sheet, dismissable, onClose: () => this.closed() });
    const shut = () => this.close();
    this._gestures = dismissable ? [closeOnBack(panel, shut), sheet && swipeToClose(panel, shut)] : [];
  }
  close() { if (this._closeFn) this._closeFn(); }
  closed() {
    this._closeFn = null;
    this._gestures.forEach((undo) => undo && undo());
    // keep the content (and any state the user typed) for the next opening
    this._body = [...this._panel.querySelector(".ck-dialog-body").childNodes];
    const a = this._panel.querySelector(".ck-dialog-actions");
    if (a) this._actions = h("div", {}, ...a.childNodes);
    if (this.flag("open")) this.removeAttribute("open");
    this.emit("ck-close");
  }
}

/**
 * <ck-palette placeholder modal open><ck-command value icon hint keywords>Libellé</ck-command>…</ck-palette>
 * Combobox + listbox. Inline by default; with `modal` it opens over the page while `open` is set. "ck-select" {value, label}.
 */
class CkPalette extends CkElement {
  static get observedAttributes() { return ["open"]; }
  render() {
    this._items = [...this.children].filter((c) => c.localName === "ck-command").map((c) => ({
      label: c.textContent.trim(), value: c.getAttribute("value") || c.textContent.trim(), icon: c.getAttribute("icon"), hint: c.getAttribute("hint"), keywords: c.getAttribute("keywords") || "" }));
    this._modal = this.flag("modal");
    const id = uid("pal");
    this._id = id;
    this.input = h("input", { role: "combobox", "aria-expanded": "true", "aria-controls": id + "-list", "aria-autocomplete": "list", "aria-label": "Commande",
      placeholder: this.getAttribute("placeholder") || "Tape une commande…", autofocus: this._modal || this.flag("autofocus") });
    this.input.addEventListener("input", () => { this._sel = 0; this.update(); });
    this.input.addEventListener("keydown", (e) => this.key(e));
    this.list = h("ul", { role: "listbox", id: id + "-list", "aria-label": "Commandes" });
    this.list.addEventListener("mousedown", (e) => e.preventDefault());
    this.empty = h("div", { class: "ck-palette-empty", role: "status" });
    this.inner = [h("div", { class: "ck-palette-in" }, h("span", { "aria-hidden": "true" }, ">"), this.input, h("kbd", {}, "Esc")), this.list];
    this._sel = 0;
    this.update();
    if (this._modal) { this.replaceChildren(); if (this.flag("open")) this.show(); return; }
    this.replaceChildren(h("div", { role: "group", "aria-label": "Palette de commandes", class: ("ck-glass ck-palette " + this.className).trim() }, this.inner));
  }
  attributeChangedCallback() { if (!this._items || !this._modal) return; if (this.flag("open")) this.show(); else this.close(); }
  show() {
    if (this._closeFn || this._opening) return;
    this._opening = true;
    if (!this.flag("open")) this.setAttribute("open", "");
    this._opening = false;
    const panel = h("section", { role: "dialog", "aria-label": "Palette de commandes", class: ("ck-glass ck-palette " + this.className).trim(), tabindex: "-1" }, this.inner);
    this._closeFn = modal(panel, { top: true, onClose: () => { this._closeFn = null; this.input.value = ""; this._sel = 0; this.update(); if (this.flag("open")) this.removeAttribute("open"); this.emit("ck-close"); } });
  }
  close() { if (this._closeFn) this._closeFn(); }
  matches() {
    const norm = (x) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const q = norm(this.input.value);
    return this._items.filter((x) => norm(x.label + " " + x.keywords).includes(q));
  }
  update() {
    const items = (this._shown = this.matches());
    this.input.setAttribute("aria-expanded", items.length > 0);
    if (items[this._sel]) this.input.setAttribute("aria-activedescendant", `${this._id}-o${this._sel}`); else this.input.removeAttribute("aria-activedescendant");
    this.list.replaceChildren(...items.map((x, i) => {
      const li = h("li", { id: `${this._id}-o${i}`, role: "option", "aria-selected": i === this._sel }, x.icon && icon(x.icon, 12), x.label, x.hint && h("small", {}, x.hint));
      li.addEventListener("mouseenter", () => { this._sel = i; this.mark(); });
      li.addEventListener("click", () => this.choose(x));
      return li;
    }));
    this.empty.textContent = `[info] aucune commande pour « ${this.input.value} »`;
    const slot = this.inner[1];
    if (items.length && slot !== this.list) { slot.replaceWith(this.list); this.inner[1] = this.list; }
    if (!items.length && slot !== this.empty) { slot.replaceWith(this.empty); this.inner[1] = this.empty; }
  }
  mark() {
    [...this.list.children].forEach((li, i) => li.setAttribute("aria-selected", i === this._sel));
    this.input.setAttribute("aria-activedescendant", `${this._id}-o${this._sel}`);
    const el = this.list.children[this._sel];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }
  key(e) {
    const n = this._shown.length;
    if (e.key === "ArrowDown") { e.preventDefault(); this._sel = Math.min(this._sel + 1, n - 1); this.mark(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); this._sel = Math.max(this._sel - 1, 0); this.mark(); }
    else if (e.key === "Home" && e.ctrlKey) { e.preventDefault(); this._sel = 0; this.mark(); }
    else if (e.key === "End" && e.ctrlKey) { e.preventDefault(); this._sel = n - 1; this.mark(); }
    else if (e.key === "Enter" && this._shown[this._sel]) { e.preventDefault(); this.choose(this._shown[this._sel]); }
    else if (e.key === "Escape" && !this._modal) this.emit("ck-close");
  }
  choose(x) { this.emit("ck-select", { value: x.value, label: x.label }); if (this._modal) this.close(); }
}

/* ---------- Toasts ---------- */
let region = null, regionMax = 3;
const timers = {};
/** The toast markup (also usable on its own: clem2kVanilla.toastElement("…", { tone: "err" })). */
export function toastElement(message, o = {}) {
  const t = o.tone || "ok";
  const action = o.action && (o.action instanceof Node ? o.action : h("button", { type: "button", class: "ck-btn ck-btn-ghost ck-btn-sm", onclick: o.action.onClick }, o.action.label));
  return h("div", { role: t === "err" ? "alert" : "status", class: "ck-glass ck-glass-lg ck-toast ck-toast-" + t },
    icon(TICON[t] || "check", 12),
    h("div", { class: "ck-toast-body" }, h("span", { class: "ck-sr" }, TONE[t] + " "), message),
    action,
    o.onClose && h("button", { type: "button", class: "ck-btn ck-iconbtn ck-btn-ghost ck-btn-sm", "aria-label": "Fermer la notification", onclick: o.onClose }, icon("close", 12)));
}
function ensureRegion() {
  if (!region || !region.isConnected) { region = h("section", { class: "ck-toasts", "aria-label": "Notifications" }); document.body.append(region); }
  return region;
}
/** Show a notification: toast("Sauvegarde terminée.", { tone, action: { label, onClick } | Node, duration }). Returns its id. */
export function toast(message, o = {}) {
  const tone = o.tone || "ok";
  const id = uid("toast");
  const duration = o.duration ?? (tone === "err" ? Infinity : 5000);
  const arm = () => { clearTimeout(timers[id]); if (duration !== Infinity) timers[id] = setTimeout(() => closeToast(id), duration); };
  const pause = () => clearTimeout(timers[id]);
  const wrap = h("div", { "data-toast": id, onmouseenter: pause, onmouseleave: arm, onfocusin: pause, onfocusout: arm },
    toastElement(message, { tone, action: o.action, onClose: () => closeToast(id) }));
  const r = ensureRegion();
  r.append(wrap);
  while (r.children.length > regionMax) { const old = r.firstElementChild; clearTimeout(timers[old.dataset.toast]); old.remove(); }
  arm();
  return id;
}
export function closeToast(id) {
  clearTimeout(timers[id]);
  const el = region && region.querySelector(`[data-toast="${id}"]`);
  if (el) el.remove();
}
/** <ck-toasts max="3" label="Notifications"></ck-toasts>: where the notifications go (optional: created on first toast()). */
class CkToasts extends CkElement {
  render() {
    regionMax = Number(this.getAttribute("max") || 3);
    region = h("section", { class: "ck-toasts", "aria-label": this.getAttribute("label") || "Notifications" });
    this.replaceChildren(region);
  }
}

/** <ck-pagination pages="12" page="5">; "ck-change" {page}. */
class CkPagination extends CkElement {
  static get observedAttributes() { return ["page", "pages"]; }
  changed() { this.page = Number(this.getAttribute("page") || 1); this.draw(); }
  render() { this.page = Number(this.getAttribute("page") || 1); this.draw(); }
  draw() {
    const n = Number(this.getAttribute("pages") || 1), cur = this.page;
    const go = (p) => () => { this.page = p; this.draw(); this.emit("ck-change", { page: p }); this.querySelector(`[aria-label="Page ${p}"]`)?.focus(); };
    const list = [];
    for (let i = 1; i <= n; i++) {
      if (i === 1 || i === n || Math.abs(i - cur) <= 1) list.push(i);
      else if (list[list.length - 1] !== "…") list.push("…");
    }
    this.replaceChildren(h("nav", { class: ("ck-pages " + this.className).trim(), "aria-label": "Pagination" },
      h("button", { type: "button", disabled: cur <= 1, "aria-label": "Page précédente", onclick: go(cur - 1) }, "<"),
      list.map((x) => x === "…" ? h("span", { class: "ck-help", "aria-hidden": "true" }, "…")
        : h("button", { type: "button", "aria-label": "Page " + x, "aria-current": x === cur ? "page" : null, onclick: go(x) }, x)),
      h("button", { type: "button", disabled: cur >= n, "aria-label": "Page suivante", onclick: go(cur + 1) }, ">")));
  }
}

/** <ck-slider label min max step value name format="{v}%"> */
class CkSlider extends CkElement {
  static get observedAttributes() { return ["value"]; }
  changed(_, v) { if (Number(v) !== Number(this.input.value)) { this.input.value = v; this._sync(); } }
  render() {
    const id = uid("sl"), min = Number(this.getAttribute("min") ?? 0), max = Number(this.getAttribute("max") ?? 100);
    const fmt = (v) => (this.getAttribute("format") || "{v}").replace("{v}", v);
    const out = h("output", { class: "ck-slider-val", for: id });
    const input = h("input", { id, type: "range", min, max, step: this.getAttribute("step") || 1, name: this.getAttribute("name"), "aria-labelledby": id + "-name" });
    input.value = this.getAttribute("value") ?? (min + max) / 2;
    const sync = () => { const v = Number(input.value); out.textContent = fmt(v); input.setAttribute("aria-valuetext", fmt(v)); input.style.setProperty("--p", ((v - min) / (max - min)) * 100 + "%"); };
    input.addEventListener("input", () => { sync(); this.emit("ck-change", { value: Number(input.value) }); });
    sync();
    this.input = input; this._sync = sync;
    this.replaceChildren(h("div", { class: ("ck-slider " + this.className).trim() }, h("div", { class: "ck-slider-top" }, h("label", { class: "ck-label", for: id }, this.getAttribute("label")), out),
      h("span", { id: id + "-name", hidden: true }, this.getAttribute("label") || ""), input));
  }
}

const SPIN = "|/-\\";
/** <ck-spinner label="chargement…"> (still under prefers-reduced-motion). */
class CkSpinner extends CkElement {
  static get observedAttributes() { return ["label"]; }
  changed(_, v) { this._text.data = v || "chargement…"; }
  render() {
    const g = h("span", { "aria-hidden": "true" }, SPIN[0]);
    this._text = document.createTextNode(this.getAttribute("label") || "chargement…");
    this.replaceChildren(h("span", { class: ("ck-spinner " + this.className).trim(), role: "status" }, g, this._text));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { let i = 0; this._t = setInterval(() => { i = (i + 1) % 4; g.textContent = SPIN[i]; }, 120); }
  }
  disconnectedCallback() { clearInterval(this._t); }
}

/** <ck-code title lang copy="false" line-numbers="false">code (HTML-escaped)</ck-code> */
class CkCode extends CkElement {
  render() {
    const code = this.textContent.replace(/^\n/, "").replace(/\n\s*$/, "");
    const lines = code.split("\n");
    const ln = this.getAttribute("line-numbers") !== "false";
    const copy = this.getAttribute("copy") !== "false";
    const title = this.getAttribute("title"), lang = this.getAttribute("lang");
    this.removeAttribute("title");  // the native tooltip would show on every line
    let btn;
    if (copy) {
      btn = h("button", { type: "button", class: "ck-btn ck-btn-ghost ck-btn-sm", "aria-live": "polite" }, "copier");
      btn.addEventListener("click", () => {
        try { navigator.clipboard.writeText(code).catch(() => {}); } catch (e) { /* clipboard unavailable */ }
        btn.textContent = "copié"; setTimeout(() => { btn.textContent = "copier"; }, 1500);
      });
    }
    this.replaceChildren(h("figure", { class: ("ck-code " + this.className).trim() },
      (title || copy) && h("figcaption", { class: "ck-code-head" }, h("span", {}, caps(title || lang || "code")), btn),
      h("pre", { tabindex: "0" }, h("code", {}, lines.map((l) => h("span", { class: ln ? "ln" : null }, (l || " ") + "\n"))))));
  }
}

/** <ck-chip value selected disabled icon>Libellé</ck-chip>: filter chip (toggle button); "ck-change" {value, selected}. */
class CkChip extends CkElement {
  static get observedAttributes() { return ["selected"]; }
  changed() { this.paint(this.flag("selected")); }
  render() {
    const b = track(h("button", { type: "button", class: ("ck-chip " + this.className).trim(), disabled: this.flag("disabled") }));
    this._icon = this.getAttribute("icon");
    this._label = [...this.childNodes];
    b.addEventListener("click", () => { const on = !this.selected; this.paint(on); this.emit("ck-change", { value: this.getAttribute("value") || b.textContent.trim(), selected: on }); });
    if (b.disabled) b.setAttribute("data-disabled", "true");
    this.button = b;
    this.replaceChildren(b);
    this.paint(this.flag("selected"));
  }
  get selected() { return this.button ? this.button.getAttribute("aria-pressed") === "true" : this.flag("selected"); }
  set selected(v) { this.paint(!!v); }
  paint(on) {
    const b = this.button;
    if (!b) return;
    b.setAttribute("aria-pressed", on);
    if (on) b.setAttribute("data-selected", "true"); else b.removeAttribute("data-selected");
    const ic = on ? icon("check", 12) : this._icon ? icon(this._icon, 12) : null;
    b.replaceChildren(...(ic ? [ic] : []), ...this._label);
  }
}

export function defineAll() {
  define("ck-icon", CkIcon);
  define("ck-tabs", CkTabs);
  define("ck-segmented", CkSegmented);
  define("ck-switch", CkSwitch);
  define("ck-toolbar", CkToolbar);
  define("ck-tooltip", CkTooltip);
  define("ck-dock", CkDock);
  define("ck-menu", CkMenu);
  define("ck-dialog", CkDialog);
  define("ck-palette", CkPalette);
  define("ck-toasts", CkToasts);
  define("ck-pagination", CkPagination);
  define("ck-slider", CkSlider);
  define("ck-spinner", CkSpinner);
  define("ck-code", CkCode);
  define("ck-chip", CkChip);
}
