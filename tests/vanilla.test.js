// Behaviour of the vanilla version (dist/clem2k-vanilla.js) in jsdom. Pixels and accessibility trees are compared
// with the React components in a real browser by tests/visual/vanilla.spec.mjs; this file covers what a static
// comparison can't: events, keyboard, focus, timers, validation.
import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { screen, fireEvent, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { virtual } from "@guidepup/virtual-screen-reader";
import { readFileSync, readdirSync } from "node:fs";
import * as V from "../src/vanilla/index.js";
import { swipe, fakeCloseWatcher } from "./gestures.js";

beforeAll(() => V.init());
afterEach(() => { document.body.innerHTML = ""; document.documentElement.style.overflow = ""; vi.useRealTimers(); });

const mount = (html) => { document.body.innerHTML = html; return document.body; };
const events = (el, type) => { const got = []; el.addEventListener(type, (e) => got.push(e.detail)); return got; };

describe("vanilla: widgets", () => {
  it("Tabs: click and arrow keys select, panels follow, ck-change is emitted", async () => {
    const user = userEvent.setup();
    mount('<ck-tabs label="Vues"><ck-tab value="a" label="logs">L</ck-tab><ck-tab value="b" label="réglages">R</ck-tab></ck-tabs>');
    const got = events(document.querySelector("ck-tabs"), "ck-change");
    expect(screen.getByRole("tablist", { name: "Vues" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "logs" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("L");
    await user.click(screen.getByRole("tab", { name: "réglages" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("R");
    await user.keyboard("{ArrowRight}");  // wraps to the first tab
    expect(screen.getByRole("tab", { name: "logs" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "logs" })).toHaveAttribute("aria-selected", "true");
    expect(got).toEqual([{ value: "b" }, { value: "a" }]);
  });

  it("SegmentedControl: radios, one checked, ck-change", async () => {
    const user = userEvent.setup();
    mount('<ck-segmented label="Période" value="7j"><option>24h</option><option>7j</option></ck-segmented>');
    const got = events(document.querySelector("ck-segmented"), "ck-change");
    expect(screen.getByRole("radio", { name: "7j" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("radio", { name: "24h" }));
    expect(screen.getByRole("radio", { name: "24h" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "7j" })).toHaveAttribute("aria-checked", "false");
    expect(got).toEqual([{ value: "24h" }]);
  });

  it("Switch: a real checkbox with role switch, submitted with the form", async () => {
    const user = userEvent.setup();
    mount('<form><ck-switch name="dark" checked>Mode sombre</ck-switch><ck-switch disabled>Off</ck-switch></form>');
    const sw = screen.getByRole("switch", { name: "Mode sombre" });
    expect(sw).toBeChecked();
    expect(new FormData(document.querySelector("form")).get("dark")).toBe("on");
    await user.click(screen.getByText("Mode sombre"));
    expect(sw).not.toBeChecked();
    expect(sw.closest(".ck-switch")).not.toHaveAttribute("data-selected");
    expect(screen.getByRole("switch", { name: "Off" })).toBeDisabled();
  });

  it("Menu inline: Tab lands on the first item, arrows / letters move, Enter acts", async () => {
    const user = userEvent.setup();
    mount('<ck-menu label="Fichier"><ck-item value="copy" shortcut="Ctrl C">Copier</ck-item><ck-item disabled>Coller</ck-item><hr><ck-item value="del" danger>Supprimer</ck-item></ck-menu>');
    const got = events(document.querySelector("ck-menu"), "ck-action");
    await user.tab();
    expect(screen.getByRole("menuitem", { name: /Copier/ })).toHaveFocus();
    await user.keyboard("{ArrowDown}");  // the disabled item is skipped
    expect(screen.getByRole("menuitem", { name: "Supprimer" })).toHaveFocus();
    await user.keyboard("c");
    expect(screen.getByRole("menuitem", { name: /Copier/ })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(got).toEqual([{ value: "copy" }]);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("Menu with trigger: modal popover labelled by the trigger, Esc closes and gives focus back", async () => {
    const user = userEvent.setup();
    mount('<main><ck-menu label="Navigation"><button slot="trigger" aria-label="Menu">≡</button><ck-item href="#a">projets</ck-item><ck-item href="#b">blog</ck-item></ck-menu></main>');
    const trigger = screen.getByRole("button", { name: "Menu" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(within(dialog).getByRole("menu", { name: "Menu" })).toBeInTheDocument();
    expect(document.querySelector("main")).toHaveAttribute("inert");
    expect(within(dialog).getByRole("menuitem", { name: "projets" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
    expect(trigger).toHaveFocus();
  });

  it("Dialog: opened by data-ck-dialog, page inert, Esc closes, focus restored, ck-close", async () => {
    const user = userEvent.setup();
    mount('<main><button data-ck-dialog="del">Supprimer…</button></main>' +
      '<ck-dialog id="del" role="alertdialog" heading="Supprimer bot-sentinel ?"><p>Définitif.</p><div slot="actions"><button data-ck-close>Annuler</button></div></ck-dialog>');
    const host = document.getElementById("del");
    const closed = events(host, "ck-close");
    await user.click(screen.getByRole("button", { name: "Supprimer…" }));
    const dlg = screen.getByRole("alertdialog", { name: "Supprimer bot-sentinel ?" });
    expect(dlg).toHaveFocus();
    expect(host).toHaveAttribute("open");
    expect(document.querySelector("main")).toHaveAttribute("inert");
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(host).not.toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Supprimer…" })).toHaveFocus();
    expect(closed.length).toBe(1);
    // the content is kept for the next opening, [data-ck-close] closes
    host.show();
    expect(screen.getByText("Définitif.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("Dialog dismissable=false ignores Esc and has no hidden dismiss button", async () => {
    const user = userEvent.setup();
    mount('<ck-dialog dismissable="false" open heading="Mise à jour"><p>En cours…</p></ck-dialog>');
    expect(screen.queryByRole("button", { name: "Rejeter" })).toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog", { name: "Mise à jour" })).toBeInTheDocument();
    document.querySelector("ck-dialog").removeAttribute("open");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("CommandPalette: filters without accents, arrows set the active option, Enter selects", async () => {
    const user = userEvent.setup();
    mount('<ck-palette><ck-command value="term" hint="Ctrl T">Ouvrir un terminal</ck-command><ck-command value="set" keywords="préférences">Réglages</ck-command><ck-command value="logs">Chercher dans les logs</ck-command></ck-palette>');
    const got = events(document.querySelector("ck-palette"), "ck-select");
    const box = screen.getByRole("combobox", { name: "Commande" });
    await user.type(box, "preferences");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Réglages"]);
    await user.clear(box);
    await user.keyboard("{ArrowDown}");
    expect(box.getAttribute("aria-activedescendant")).toBe(screen.getAllByRole("option")[1].id);
    expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Enter}");
    expect(got).toEqual([{ value: "set", label: "Réglages" }]);
    await user.type(box, "zzz");
    expect(screen.getByRole("status")).toHaveTextContent("[info] aucune commande pour « zzz »");
  });

  it("CommandPalette modal: opened by data-ck-palette, closes after a choice", async () => {
    const user = userEvent.setup();
    mount('<button data-ck-palette="pal">Commandes</button><ck-palette id="pal" modal><ck-command>Réglages</ck-command></ck-palette>');
    await user.click(screen.getByRole("button", { name: "Commandes" }));
    expect(screen.getByRole("dialog", { name: "Palette de commandes" })).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Commandes" })).toHaveFocus();
  });

  it("toast(): status / alert, auto-close after 5 s except errors, at most 3", () => {
    vi.useFakeTimers();
    mount('<ck-toasts max="3"></ck-toasts>');
    V.toast("Sauvegarde terminée.");
    V.toast("Échec.", { tone: "err" });
    const region = screen.getByRole("region", { name: "Notifications" });
    expect(within(region).getByRole("status")).toHaveTextContent("[ok] Sauvegarde terminée.");
    expect(within(region).getByRole("alert")).toHaveTextContent("[err] Échec.");
    vi.advanceTimersByTime(5100);
    expect(within(region).queryByRole("status")).toBeNull();
    expect(within(region).getByRole("alert")).toBeInTheDocument();
    V.toast("a"); V.toast("b"); V.toast("c");
    expect(region.children.length).toBe(3);
    expect(within(region).queryByRole("alert")).toBeNull();  // the oldest went first
    fireEvent.click(within(region).getAllByRole("button", { name: "Fermer la notification" })[0]);
    expect(region.children.length).toBe(2);
  });

  it("Pagination, Slider, Spinner, CodeBlock, Icon", async () => {
    const user = userEvent.setup();
    mount('<ck-pagination pages="12" page="5"></ck-pagination><ck-slider label="Volume" value="42" format="{v}%"></ck-slider>' +
      '<ck-spinner label="connexion…"></ck-spinner><ck-code title="main.py">\nprint("neo")\n</ck-code><ck-icon name="bot" label="bot"></ck-icon>');
    const got = events(document.querySelector("ck-pagination"), "ck-change");
    await user.click(screen.getByRole("button", { name: "Page 6" }));
    expect(screen.getByRole("button", { name: "Page 6" })).toHaveAttribute("aria-current", "page");
    expect(got).toEqual([{ page: 6 }]);
    const range = screen.getByRole("slider", { name: "Volume" });
    expect(range).toHaveAttribute("aria-valuetext", "42%");
    fireEvent.input(range, { target: { value: "50" } });
    expect(document.querySelector(".ck-slider-val")).toHaveTextContent("50%");
    expect(range.style.getPropertyValue("--p")).toBe("50%");
    expect(screen.getByText("connexion…")).toHaveAttribute("role", "status");
    expect(document.querySelector(".ck-code-head")).toHaveTextContent("main.py");
    expect(document.querySelectorAll(".ck-code .ln").length).toBe(1);
    expect(document.querySelector("ck-icon")).toBeNull();  // replaced by its svg
    expect(screen.getByRole("img", { name: "bot" }).tagName).toBe("svg");
  });
});

describe("vanilla: mobile", () => {
  it("Chip toggles with aria-pressed and emits ck-change; Sheet opens as a dialog at the bottom", async () => {
    const user = userEvent.setup();
    mount('<ck-chip value="py">python</ck-chip><ck-dialog id="s" sheet heading="Redémarrer ?"><p>t</p></ck-dialog><button data-ck-dialog="s">Ouvrir</button>');
    const got = events(document.querySelector("ck-chip"), "ck-change");
    const chip = screen.getByRole("button", { name: "python" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(document.querySelector("ck-chip").selected).toBe(true);
    expect(got).toEqual([{ value: "py", selected: true }]);
    await user.click(screen.getByRole("button", { name: "Ouvrir" }));
    expect(screen.getByRole("dialog", { name: "Redémarrer ?" })).toHaveClass("ck-sheet");
    expect(document.querySelector(".ck-overlay")).toHaveClass("ck-overlay-sheet");
  });
});

describe("vanilla: closing a sheet", () => {
  const SHEET = '<ck-dialog sheet open heading="Trier"><p>contenu</p></ck-dialog>';
  const dialog = () => screen.queryByRole("dialog");
  const settle = () => new Promise((r) => setTimeout(r, 300));

  it("has a close button, none when it is not dismissable", async () => {
    mount(SHEET);
    const got = events(document.querySelector("ck-dialog"), "ck-close");
    await userEvent.setup().click(within(dialog()).getByRole("button", { name: "Fermer" }));
    expect(dialog()).toBeNull();
    expect(got).toHaveLength(1);
    mount('<ck-dialog sheet open dismissable="false" heading="Trier">x</ck-dialog>');
    expect(within(dialog()).queryByRole("button", { name: "Fermer" })).toBeNull();
    swipe(screen.getByText("Trier"), 300);
    await settle();
    expect(dialog()).not.toBeNull();
  });

  it("closes on a swipe down, not up, sideways, nor when its content is scrolled", async () => {
    mount(SHEET);
    swipe(screen.getByText("contenu"), -200);
    swipe(screen.getByText("contenu"), 60, { dx: 200 });
    dialog().scrollTop = 40;
    swipe(screen.getByText("contenu"), 300);
    await settle();
    expect(dialog()).not.toBeNull();
    dialog().scrollTop = 0;
    swipe(screen.getByText("contenu"), 300);
    await settle();
    expect(dialog()).toBeNull();
  });

  it("closes on the back gesture, topmost first, and stops watching once closed", async () => {
    const w = fakeCloseWatcher();
    try {
      mount(SHEET);
      w.back();
      expect(dialog()).toBeNull();
      await settle();
      expect(w.live).toHaveLength(0);
    } finally { w.restore(); }
  });
});

describe("vanilla: dynamic content", () => {
  it("update() re-renders lists; attributes stay live after the first render", async () => {
    const user = userEvent.setup();
    mount('<ck-menu label="Actions"><button slot="trigger">Actions</button><ck-item value="a">Alpha</ck-item></ck-menu>' +
      '<ck-tabs value="a"><ck-tab value="a" label="A">1</ck-tab><ck-tab value="b" label="B">2</ck-tab></ck-tabs>' +
      '<ck-pagination pages="3" page="1"></ck-pagination><ck-slider label="Vol" value="10"></ck-slider><ck-spinner label="un"></ck-spinner>');
    const menu = document.querySelector("ck-menu");
    menu.update('<ck-item value="b">Bêta</ck-item><ck-item value="c">Gamma</ck-item>');
    await user.click(screen.getByRole("button", { name: "Actions" }));
    expect(screen.getAllByRole("menuitem").map((x) => x.textContent)).toEqual(["Bêta", "Gamma"]);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Actions" }));  // one listener only: opens, does not toggle twice
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    document.querySelector("ck-tabs").setAttribute("value", "b");
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
    document.querySelector("ck-pagination").setAttribute("page", "3");
    expect(screen.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
    document.querySelector("ck-slider").setAttribute("value", "70");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "70");
    document.querySelector("ck-spinner").setAttribute("label", "deux");
    expect(screen.getByText("deux")).toHaveAttribute("role", "status");
  });
});

describe("vanilla: field validation (delegated)", () => {
  const form = '<form novalidate><div class="ck-field"><label class="ck-label" for="h">Hôte</label><input id="h" class="ck-input" required aria-describedby="h-help"><span id="h-help" class="ck-help">Sans le protocole.</span></div>' +
    '<div class="ck-field"><label class="ck-label" for="m">E-mail</label><input id="m" type="email" class="ck-input" data-msg-type-mismatch="une vraie adresse stp"></div><button>OK</button></form>';

  it("on blur: French message in the help line, aria-invalid; fixed as soon as it becomes valid", async () => {
    const user = userEvent.setup();
    mount(form);
    const host = screen.getByRole("textbox", { name: "Hôte" });
    await user.click(host); await user.tab();
    expect(host).toHaveAttribute("aria-invalid", "true");
    expect(host).toHaveAccessibleDescription("[err] champ obligatoire");
    await user.type(host, "vision");
    expect(host).not.toHaveAttribute("aria-invalid");
    expect(host).toHaveAccessibleDescription("Sans le protocole.");
  });

  it("custom message per validity key, help line created and removed when missing", async () => {
    const user = userEvent.setup();
    mount(form);
    const mail = screen.getByRole("textbox", { name: "E-mail" });
    await user.type(mail, "neo"); await user.tab();
    expect(mail).toHaveAccessibleDescription("[err] une vraie adresse stp");
    await user.type(mail, "@zion.io");
    expect(mail).not.toHaveAttribute("aria-invalid");
    expect(mail.closest(".ck-field").querySelector(".ck-help")).toBeNull();
  });

  it("checkValidity() on submit shows every message instead of the browser bubble", () => {
    mount(form.replace(" novalidate", ""));
    const f = document.querySelector("form");
    expect(f.checkValidity()).toBe(false);
    expect(screen.getByRole("textbox", { name: "Hôte" })).toHaveAccessibleDescription("[err] champ obligatoire");
  });
});

describe("vanilla: accessibility", () => {
  it("every vanilla preview passes axe", async () => {
    const dir = "design-system/previews-vanilla/";
    for (const f of readdirSync(dir)) {
      const html = readFileSync(dir + f, "utf8");
      document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.lastIndexOf("</body>")).replace(/<script>[\s\S]*?<\/script>/g, "");
      const r = await axe.run(document.body, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
      expect(r.violations.map((v) => `${f}: ${v.id} ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
      document.querySelectorAll(".ck-overlay").forEach((o) => o.remove());
      document.body.innerHTML = "";
    }
  });

  it("virtual screen reader: tabs, switch and segmented control are announced like the React ones", async () => {
    mount('<ck-tabs label="Vues"><ck-tab value="a" label="logs">L</ck-tab><ck-tab value="b" label="réglages">R</ck-tab></ck-tabs>' +
      '<ck-switch checked>Mode sombre</ck-switch><ck-segmented label="Vue"><option>Liste</option><option>Grille</option></ck-segmented>');
    await virtual.start({ container: document.body });
    const spoken = [];
    for (let i = 0; i < 30; i++) {
      const p = await virtual.lastSpokenPhrase();
      spoken.push(p);
      if (p === "end of document") break;
      await virtual.next();
    }
    await virtual.stop();
    const all = spoken.join(" | ");
    expect(all).toContain("tablist, Vues");
    expect(all).toMatch(/tab, logs, .*selected/);
    expect(all).toMatch(/switch, Mode sombre, .*(checked|on)/);
    expect(all).toContain("radiogroup, Vue");
    expect(all).toMatch(/radio, Liste, .*checked/);
  });
});
