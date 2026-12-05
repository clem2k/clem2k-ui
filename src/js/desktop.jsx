import React from "react";
import * as RAC from "react-aria-components";
import { cx, uiLocale } from "./util.js";
import { Glass, Icon } from "./primitives.jsx";
import { Tooltip } from "./feedback.jsx";

/** Desktop window: glass shell, title bar, optional sidebar / toolbar / status bar, opaque content. */
export function Window(p) {
  return (
    <Glass className={cx("ck-window", p.className)} role="group" aria-label={p.title} style={p.style}>
      <div className="ck-titlebar">
        {p.titlebarStart}
        <div className="ck-titlebar-title">{p.title}</div>
        {p.titlebarEnd}
        <div className="ck-wctl">
          <button type="button" aria-label="Réduire" onClick={p.onMinimize}><span aria-hidden="true">–</span></button>
          <button type="button" aria-label="Agrandir" onClick={p.onMaximize}><span aria-hidden="true">□</span></button>
          <button type="button" aria-label="Fermer" data-close="" onClick={p.onClose}><span aria-hidden="true">×</span></button>
        </div>
      </div>
      <div className="ck-window-body">
        {p.sidebar}
        <div className="ck-window-main">
          {p.toolbar && <div className="ck-window-toolbar">{p.toolbar}</div>}
          <div className="ck-window-content">{p.children}</div>
          {p.statusbar}
        </div>
      </div>
    </Glass>
  );
}

/** Floating glass toolbar; arrow keys move between its controls (one Tab stop). */
export function Toolbar(p) {
  return <RAC.Toolbar aria-label={p.label} className={cx("ck-glass ck-glass-pill ck-toolbar", p.className)}>{p.children}</RAC.Toolbar>;
}
Toolbar.Separator = function ToolbarSeparator() { return <RAC.Separator orientation="vertical" className="ck-toolbar-sep" />; };

export function Sidebar(p) {
  return (
    <Glass as="aside" className={cx("ck-sidebar", p.floating && "ck-sidebar-floating", p.className)}>
      <nav aria-label={p.label || "Navigation latérale"}>
        {(p.sections || []).map((s, i) => (
          <React.Fragment key={i}>
            {s.title && <h2 className="ck-sidebar-title" aria-label={s.title}>{s.title}</h2>}
            {s.items.map((it) => (
              <a key={it.label} href={it.href || "#"} aria-current={it.current ? "page" : undefined}
                onClick={it.onClick ? (e) => { if (!it.href) e.preventDefault(); it.onClick(e); } : undefined}>
                {it.icon && <Icon name={it.icon} size={12} />}{it.label}
                {it.count !== undefined && <><span className="ck-count" aria-hidden="true">{it.count}</span><span className="ck-sr">, {it.count} éléments</span></>}
              </a>
            ))}
          </React.Fragment>
        ))}
      </nav>
    </Glass>
  );
}

export function StatusBar(p) {
  return (
    <div className={cx("ck-statusbar", p.className)} role="status">
      {(p.left || []).map((x, i) => <span key={i}>{i === 0 && p.online !== false && <span className="ck-dot" aria-hidden="true" />}{x}</span>)}
      <span className="ck-spacer" />
      {(p.right || []).map((x, i) => <span key={i}>{x}</span>)}
    </div>
  );
}

/** App dock: glass, arrow-key navigation, tooltip on hover/focus, dot under open apps. */
export function Dock(p) {
  return (
    <RAC.Toolbar aria-label={p.label || "Dock"} className={cx("ck-glass ck-dock", p.className)}>
      {(p.items || []).map((it, i) => it === "-"
        ? <RAC.Separator key={"s" + i} orientation="vertical" className="ck-dock-sep" />
        : (
          <Tooltip key={it.label} content={it.label} aria-hidden>
            <RAC.Button aria-label={it.label + (it.current ? " (ouvert)" : "")} data-current={it.current ? "" : undefined}
              onPress={it.onClick} className="ck-dock-btn"><Icon name={it.icon} size={24} /></RAC.Button>
          </Tooltip>
        ))}
    </RAC.Toolbar>
  );
}

/** Menu with keyboard navigation. With `trigger` (a clem2k Button/IconButton) it opens in a popover. */
export function Menu(p) {
  const items = p.items || [];
  const byId = {};
  const menu = (
    <RAC.Menu aria-label={p.label || "Menu"} className={cx("ck-glass ck-glass-lg ck-menu", p.className)}
      onAction={(key) => { const it = byId[key]; if (it && it.onClick) it.onClick(); if (p.onAction) p.onAction(key); }}>
      {items.map((it, i) => {
        if (it === "-") return <RAC.Separator key={"s" + i} className="ck-menu-sep" />;
        const id = it.id || it.label; byId[id] = it;
        return (
          <RAC.MenuItem key={id} id={id} textValue={it.label} href={it.href} isDisabled={it.disabled}
            className={cx("ck-menu-item", it.danger && "is-danger")}>
            {it.icon ? <Icon name={it.icon} size={12} /> : <span className="ck-menu-noicon" />}
            <span className="ck-menu-label">{it.label}</span>
            {it.shortcut && <RAC.Keyboard className="ck-kbd">{it.shortcut}</RAC.Keyboard>}
          </RAC.MenuItem>
        );
      })}
    </RAC.Menu>
  );
  if (!p.trigger) return <RAC.I18nProvider locale={uiLocale(p)}>{menu}</RAC.I18nProvider>;
  return (
    <RAC.I18nProvider locale={uiLocale(p)}>
      <RAC.MenuTrigger>
        {p.trigger}
        <RAC.Popover placement={p.placement || "bottom end"} offset={8} className="ck-popover">{menu}</RAC.Popover>
      </RAC.MenuTrigger>
    </RAC.I18nProvider>
  );
}

/**
 * Command palette (combobox + listbox pattern).
 * Without `open` it renders inline; with `open`/`onClose` it is a modal (focus trapped, Esc closes, focus restored).
 */
export function CommandPalette(p) {
  const [q, setQ] = React.useState("");
  const [sel, setSel] = React.useState(0);
  const uid = React.useId();
  const listRef = React.useRef(null);
  const norm = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const items = (p.items || []).filter((x) => norm(x.label + " " + (x.keywords || "")).includes(norm(q)));
  const modal = p.open !== undefined;
  React.useEffect(() => {
    const el = listRef.current && listRef.current.querySelector('[aria-selected="true"]');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }, [sel]);
  React.useEffect(() => { if (modal && !p.open) { setQ(""); setSel(0); } }, [p.open, modal]);
  function choose(x) { if (p.onSelect) p.onSelect(x); }
  function onKeyDown(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel(Math.min(sel + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel(Math.max(sel - 1, 0)); }
    else if (e.key === "Home" && e.ctrlKey) { e.preventDefault(); setSel(0); }
    else if (e.key === "End" && e.ctrlKey) { e.preventDefault(); setSel(items.length - 1); }
    else if (e.key === "Enter" && items[sel]) { e.preventDefault(); choose(items[sel]); }
    else if (e.key === "Escape" && !modal && p.onClose) { p.onClose(); }
  }
  const listId = uid + "-list";
  const body = (
    <>
      <div className="ck-palette-in">
        <span aria-hidden="true">&gt;</span>
        <input role="combobox" aria-expanded={items.length > 0} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={items[sel] ? uid + "-o" + sel : undefined} aria-label="Commande"
          autoFocus={p.autoFocus || modal} value={q} placeholder={p.placeholder || "Tape une commande…"}
          onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={onKeyDown} />
        <kbd>Esc</kbd>
      </div>
      {items.length ? (
        <ul role="listbox" id={listId} ref={listRef} aria-label="Commandes">
          {items.map((x, i) => (
            <li key={x.label} id={uid + "-o" + i} role="option" aria-selected={i === sel}
              onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setSel(i)} onClick={() => choose(x)}>
              {x.icon && <Icon name={x.icon} size={12} />}{x.label}{x.hint && <small>{x.hint}</small>}
            </li>
          ))}
        </ul>
      ) : <div className="ck-palette-empty" role="status">[info] aucune commande pour « {q} »</div>}
    </>
  );
  if (!modal) return <Glass className={cx("ck-palette", p.className)} role="group" aria-label="Palette de commandes">{body}</Glass>;
  return (
    <RAC.I18nProvider locale={uiLocale(p)}>
    <RAC.ModalOverlay isOpen={p.open} onOpenChange={(o) => { if (!o && p.onClose) p.onClose(); }} isDismissable className="ck-overlay ck-overlay-top">
      <RAC.Modal className="ck-modal">
        <RAC.Dialog aria-label="Palette de commandes" className={cx("ck-glass ck-palette", p.className)}>{body}</RAC.Dialog>
      </RAC.Modal>
    </RAC.ModalOverlay>
    </RAC.I18nProvider>
  );
}
