import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, within, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as C from "../src/js/index.js";
import { swipe, fakeCloseWatcher } from "./gestures.js";

const user = () => userEvent.setup();

async function noA11yViolations(container) {
  const r = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  const msgs = r.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
  expect(msgs).toEqual([]);
}

describe("every component renders", () => {
  it("renders the 48 components without crashing and without axe violations", async () => {
    const { container } = render(
      <main>
        <C.NavBar links={[{ label: "projets", href: "#", current: true }, { label: "blog", href: "#b" }]} />
        <C.Hero title="wake up, neo" text="texte" actions={<C.Button variant="primary">Go</C.Button>} />
        <C.Glass>verre</C.Glass><C.Icon name="tie" label="cravate" />
        <C.Button icon="play">Lancer</C.Button><C.IconButton icon="close" label="Fermer" />
        <C.SegmentedControl label="Vue" options={["a", "b"]} /><C.Switch label="Notifs" />
        <C.TextField label="Nom" help="aide" /><C.TextArea label="Notes" /><C.Select label="Env" options={["a", "b"]} />
        <C.Checkbox label="Ok" /><C.RadioGroup label="Choix" options={["x", "y"]} /><C.Slider label="Vol" />
        <C.SearchField /><C.Tabs tabs={[{ id: "a", label: "A", content: "pa" }, { id: "b", label: "B", content: "pb" }]} />
        <C.Breadcrumbs items={[{ label: "~", href: "#" }, { label: "x" }]} /><C.Pagination pages={5} />
        <C.Window title="w" sidebar={<C.Sidebar sections={[{ title: "s", items: [{ label: "a", icon: "home", current: true }] }]} />}
          toolbar={<C.Toolbar label="Actions"><C.IconButton icon="play" label="Play" /><C.Toolbar.Separator /></C.Toolbar>}
          statusbar={<C.StatusBar left={["ok"]} right={["r"]} />}>contenu</C.Window>
        <C.Dock items={[{ label: "Terminal", icon: "terminal", current: true }, "-", { label: "Code", icon: "code" }]} />
        <C.CommandPalette items={[{ label: "Ouvrir" }]} /><C.Menu label="Actions" items={[{ label: "Copier", shortcut: "Ctrl C" }, "-", { label: "Suppr", danger: true }]} />
        <C.Card title="t" meta="m">c</C.Card><C.Prose lead="chapeau"><p>texte</p></C.Prose><C.Badge tone="ok">up</C.Badge><C.Avatar name="clem2k" online /><C.Kbd>K</C.Kbd>
        <C.Table columns={[{ key: "a", label: "A" }]} rows={[{ a: 1 }]} /><C.CodeBlock code={"a\nb"} />
        <C.Terminal lines={[{ tone: "ok", text: "fine" }]} /><C.EmptyState title="vide" />
        <C.Alert tone="warn" title="t">x</C.Alert><C.Toast>ok</C.Toast><C.Progress value={40} label="dl" />
        <C.ToastProvider><C.Spinner /></C.ToastProvider><C.Skeleton /><C.Tooltip content="aide"><C.Button>?</C.Button></C.Tooltip>
        <C.Footer columns={[{ title: "liens", links: [{ label: "gh" }] }]} />
        <C.TabBar label="Onglets" items={[{ label: "accueil", icon: "home", href: "#", current: true }, { label: "messages", icon: "mail", href: "#m", count: 2 }]} />
        <C.Chip defaultSelected>en ligne</C.Chip><C.Fab label="Nouveau" /><C.IconButton icon="bell" label="Alertes" count={3} />
        <C.List label="Liste" items={[{ title: "traefik", text: "up", icon: "network", href: "#t" }, { title: "sentinel" }]} />
      </main>
    );
    expect(container.querySelectorAll(".ck-glass").length).toBeGreaterThan(5);
    await noA11yViolations(container);
  });
});

describe("mobile", () => {
  it("TabBar: current page, count read with the label; Chip toggles; List rows; Sheet is a dialog", async () => {
    const u = user();
    const changes = [];
    render(<>
      <C.TabBar items={[{ label: "accueil", icon: "home", href: "#", current: true }, { label: "messages", icon: "mail", href: "#m", count: 3 }]} />
      <C.Chip onChange={(v) => changes.push(v)}>python</C.Chip>
      <C.List label="Conteneurs" items={[{ title: "traefik", text: "up", href: "#t" }, { title: "sentinel" }]} />
      <C.Sheet title="Redémarrer ?" trigger={<C.Button>Ouvrir</C.Button>}>texte</C.Sheet>
    </>);
    expect(screen.getByRole("link", { name: "accueil" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "messages, 3 nouveaux" })).toBeInTheDocument();
    const chip = screen.getByRole("button", { name: "python" });
    await u.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(changes).toEqual([true]);
    expect(within(screen.getByRole("list", { name: "Conteneurs" })).getAllByRole("listitem")).toHaveLength(2);
    await u.click(screen.getByRole("button", { name: "Ouvrir" }));
    const sheet = await screen.findByRole("dialog", { name: "Redémarrer ?" });
    expect(sheet).toHaveClass("ck-sheet");
  });
});

describe("closing a sheet", () => {
  const settle = () => act(() => new Promise((r) => setTimeout(r, 300)));
  const open = (props) => { const onClose = vi.fn(); const r = render(<C.Sheet open title="Trier" onClose={onClose} {...props}><p>contenu</p></C.Sheet>); return { onClose, ...r }; };

  it("close button, swipe down and back gesture call onClose; nothing does when not dismissable", async () => {
    const w = fakeCloseWatcher();
    try {
      const a = open();
      await user().click(within(screen.getByRole("dialog")).getByRole("button", { name: "Fermer" }));
      expect(a.onClose).toHaveBeenCalledTimes(1);
      swipe(screen.getByText("contenu"), -200);
      await settle();
      expect(a.onClose).toHaveBeenCalledTimes(1);
      swipe(screen.getByText("contenu"), 300);
      await settle();
      expect(a.onClose).toHaveBeenCalledTimes(2);
      act(() => w.back());
      expect(a.onClose).toHaveBeenCalledTimes(3);
      a.unmount();
      expect(w.live).toHaveLength(0);
      const b = open({ dismissable: false });
      expect(within(screen.getByRole("dialog")).queryByRole("button", { name: "Fermer" })).toBeNull();
      swipe(screen.getByText("contenu"), 300);
      await settle();
      expect(b.onClose).not.toHaveBeenCalled();
    } finally { w.restore(); }
  });
});

describe("Dialog", () => {
  it("traps focus, closes on Escape and restores focus to the trigger", async () => {
    const u = user();
    render(<C.Dialog title="Supprimer ?" trigger={<C.Button>Ouvrir</C.Button>}
      actions={(close) => <><C.Button onClick={close}>Annuler</C.Button><C.Button variant="danger">Supprimer</C.Button></>}>texte</C.Dialog>);
    const trigger = screen.getByRole("button", { name: "Ouvrir" });
    await u.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Supprimer ?" });
    expect(dialog).toContainElement(document.activeElement);
    for (let i = 0; i < 4; i++) { await u.tab(); expect(dialog).toContainElement(document.activeElement); }
    await u.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("controlled: onClose fires on Escape", async () => {
    const onClose = vi.fn();
    render(<C.Dialog open title="Hello" onClose={onClose}>x</C.Dialog>);
    await screen.findByRole("dialog");
    await user().keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Menu", () => {
  it("opens from its trigger, arrows move, Enter runs the action, focus returns", async () => {
    const u = user(); const onCopy = vi.fn();
    render(<C.Menu label="Fichier" trigger={<C.Button>Fichier</C.Button>}
      items={[{ label: "Copier", onClick: onCopy }, { label: "Coller" }, "-", { label: "Supprimer", danger: true }]} />);
    const trigger = screen.getByRole("button", { name: "Fichier" });
    trigger.focus();
    await u.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(within(menu).getAllByRole("menuitem")[0]).toHaveFocus());
    await u.keyboard("{ArrowDown}");
    expect(within(menu).getByRole("menuitem", { name: /Coller/ })).toHaveFocus();
    await u.keyboard("{ArrowUp}{Enter}");
    expect(onCopy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});

describe("Tabs", () => {
  it("arrow keys move the selection", async () => {
    const u = user();
    render(<C.Tabs tabs={[{ id: "a", label: "aperçu", content: "A" }, { id: "b", label: "logs", content: "B" }, { id: "c", label: "réglages", content: "C" }]} />);
    const tabs = screen.getAllByRole("tab");
    await u.click(tabs[0]);
    await u.keyboard("{ArrowRight}");
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("B");
    await u.keyboard("{End}");
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
  });
});

describe("CommandPalette", () => {
  const items = [{ label: "Ouvrir un terminal" }, { label: "Redémarrer" }, { label: "Réglages" }];
  it("filters, moves the active option and selects with Enter", async () => {
    const u = user(); const onSelect = vi.fn();
    render(<C.CommandPalette items={items} onSelect={onSelect} />);
    const box = screen.getByRole("combobox");
    await u.click(box);
    await u.keyboard("re");  // accent-insensitive: matches "Redémarrer" and "Réglages"
    expect(screen.getAllByRole("option")).toHaveLength(2);
    await u.keyboard("{ArrowDown}");
    const active = document.getElementById(box.getAttribute("aria-activedescendant"));
    expect(active).toHaveTextContent("Réglages");
    await u.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(items[2]);
  });
  it("modal mode: focuses the input and closes on Escape", async () => {
    const onClose = vi.fn();
    render(<C.CommandPalette open items={items} onClose={onClose} />);
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    await user().keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Tooltip", () => {
  it("appears on keyboard focus", async () => {
    const u = user();
    render(<C.Tooltip content="Redémarrer"><C.IconButton icon="power" label="Redémarrer le conteneur" /></C.Tooltip>);
    await u.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Redémarrer");
  });
});

describe("Toolbar and Dock", () => {
  it("toolbar is one Tab stop with arrow navigation", async () => {
    const u = user();
    render(<><C.Toolbar label="Actions"><C.IconButton icon="play" label="A" /><C.IconButton icon="power" label="B" /></C.Toolbar><button>après</button></>);
    await u.tab();
    expect(screen.getByRole("button", { name: "A" })).toHaveFocus();
    await u.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "B" })).toHaveFocus();
    await u.tab();
    expect(screen.getByRole("button", { name: "après" })).toHaveFocus();
  });
});

describe("form controls", () => {
  it("Switch toggles with Space; SegmentedControl changes value", async () => {
    const u = user(); const onChange = vi.fn(); const onSeg = vi.fn();
    render(<><C.Switch label="Notifs" onChange={onChange} /><C.SegmentedControl label="Vue" options={["liste", "grille"]} onChange={onSeg} /></>);
    await u.tab(); await u.keyboard(" ");
    expect(onChange).toHaveBeenLastCalledWith(true);
    await u.click(screen.getByRole("radio", { name: "grille" }));
    expect(onSeg).toHaveBeenLastCalledWith("grille");
  });
  it("TextField links its error message", () => {
    render(<C.TextField label="Port" error="port déjà utilisé" />);
    const input = screen.getByLabelText("Port");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("[err] port déjà utilisé");
  });
  it("Button onClick works through react-aria onPress", async () => {
    const fn = vi.fn();
    render(<C.Button onClick={fn}>Go</C.Button>);
    await user().click(screen.getByRole("button", { name: "Go" }));
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("validation", () => {
  it("required field: French message on blur, linked to the input, cleared when fixed", async () => {
    const u = user();
    render(<form><C.TextField label="Email" type="email" required /><button>Envoyer</button></form>);
    const input = screen.getByLabelText(/Email/);
    await u.click(input); await u.tab();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("[err] champ obligatoire");
    await u.click(input); await u.keyboard("clem2k");
    await u.tab();
    expect(input).toHaveAccessibleDescription("[err] adresse e-mail invalide");
    await u.click(input); await u.keyboard("@vision.local");
    expect(input).not.toHaveAttribute("aria-invalid");
  });
  it("submit shows every error without the browser bubble", async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(<form onSubmit={onSubmit}><C.TextField label="Nom" required /><C.Select label="Env" required options={[{ value: "", label: "—" }, "prod"]} /><button>Envoyer</button></form>);
    await user().click(screen.getByRole("button", { name: "Envoyer" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByText("[err] champ obligatoire")).toHaveLength(2);
  });
});

describe("ToastProvider", () => {
  it("queues toasts, closes ok ones after the duration, keeps errors", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    function Demo() { const t = C.useToast(); return <><button onClick={() => t.show("Sauvegardé")}>ok</button><button onClick={() => t.show("Échec", { tone: "err" })}>err</button></>; }
    render(<C.ToastProvider><Demo /></C.ToastProvider>);
    const u = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await u.click(screen.getByText("ok")); await u.click(screen.getByText("err"));
    const region = screen.getByRole("region", { name: "Notifications" });
    expect(within(region).getByRole("status")).toHaveTextContent("Sauvegardé");
    expect(within(region).getByRole("alert")).toHaveTextContent("Échec");
    act(() => { vi.advanceTimersByTime(5100); });
    expect(within(region).queryByRole("status")).toBeNull();
    expect(within(region).getByRole("alert")).toBeInTheDocument();
    act(() => { C.toast("Global"); });
    expect(within(region).getByText("Global")).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("Pagination", () => {
  it("next / previous and current page", async () => {
    const u = user();
    render(<C.Pagination pages={10} defaultPage={5} />);
    expect(screen.getByRole("button", { name: "Page 5" })).toHaveAttribute("aria-current", "page");
    await u.click(screen.getByRole("button", { name: "Page suivante" }));
    expect(screen.getByRole("button", { name: "Page 6" })).toHaveAttribute("aria-current", "page");
  });
});

describe("bundles", () => {
  it("the classic script exposes the components on window.clem2k", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("dist/clem2k.js", "utf8");
    expect(src).not.toMatch(/<\/script|<!--/i);
    window.React = React; window.ReactDOM = await import("react-dom");
    new Function(src)();
    expect(Object.keys(window.clem2k)).toHaveLength(50); // 48 components + useToast + toast
  });
});
