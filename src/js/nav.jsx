import React from "react";
import * as RAC from "react-aria-components";
import { cx, useCtl } from "./util.js";
import { Glass, Icon, Caps } from "./primitives.jsx";
import { Menu } from "./desktop.jsx";
import { IconButton } from "./actions.jsx";

/** Web navigation bar: glass pill, sticky. Below 720px the links collapse into a menu. */
export function NavBar(p) {
  const links = p.links || [];
  return (
    <Glass as="nav" shape="pill" className={cx("ck-nav", p.className)} aria-label={p.label || "Navigation principale"}>
      <a className="ck-brand" href={p.homeHref || "#"}>{p.logo && <img className="ck-logo" src={p.logo} alt="" />}{p.brand || "clem2k"}</a>
      <div className="ck-nav-links">
        {links.map((l) => <a key={l.href + String(l.label)} href={l.href} aria-current={l.current ? "page" : undefined}>{l.label}</a>)}
      </div>
      {links.length > 0 && (
        <div className="ck-nav-more">
          <Menu label="Navigation" trigger={<IconButton icon="menu" label="Menu" />}
            items={links.map((l) => ({ label: String(l.label), href: l.href }))} />
        </div>
      )}
      {p.actions}
    </Glass>
  );
}

/** Content tabs: arrow keys move between tabs, Home/End jump to the ends. */
export function Tabs(p) {
  const tabs = p.tabs || [];
  const [value, setValue] = useCtl(p.value, p.defaultValue !== undefined ? p.defaultValue : tabs[0] && tabs[0].id, p.onChange);
  return (
    <RAC.Tabs selectedKey={value} onSelectionChange={setValue} className={cx("ck-tabs-root", p.className)}>
      <RAC.TabList aria-label={p.label || "Onglets"} className="ck-tabs">
        {tabs.map((t) => <RAC.Tab key={t.id} id={t.id} className="ck-tab">{t.label}</RAC.Tab>)}
      </RAC.TabList>
      {tabs.map((t) => t.content !== undefined && <RAC.TabPanel key={t.id} id={t.id} className="ck-tabpanel">{t.content}</RAC.TabPanel>)}
    </RAC.Tabs>
  );
}

export function Breadcrumbs(p) {
  const items = p.items || [];
  return (
    <nav aria-label="Fil d'Ariane" className={p.className}>
      <ol className="ck-crumbs">
        {items.map((x, i) => <li key={i}>{i === items.length - 1 ? <span aria-current="page">{x.label}</span> : <a href={x.href || "#"}>{x.label}</a>}</li>)}
      </ol>
    </nav>
  );
}

export function Pagination(p) {
  const n = p.pages || 1;
  const [cur, setCur] = useCtl(p.page, p.defaultPage || 1, p.onChange);
  const list = [];
  for (let i = 1; i <= n; i++) {
    if (i === 1 || i === n || Math.abs(i - cur) <= 1) list.push(i);
    else if (list[list.length - 1] !== "…") list.push("…");
  }
  return (
    <nav className={cx("ck-pages", p.className)} aria-label="Pagination">
      <button type="button" disabled={cur <= 1} onClick={() => setCur(cur - 1)} aria-label="Page précédente">&lt;</button>
      {list.map((x, i) => x === "…" ? <span key={"e" + i} className="ck-help" aria-hidden="true">…</span>
        : <button key={x} type="button" aria-label={"Page " + x} aria-current={x === cur ? "page" : undefined} onClick={() => setCur(x)}>{x}</button>)}
      <button type="button" disabled={cur >= n} onClick={() => setCur(cur + 1)} aria-label="Page suivante">&gt;</button>
    </nav>
  );
}

export function Footer(p) {
  return (
    <footer className={cx("ck-footer", p.className)}>
      <div><div className="ck-brand">{p.brand || "clem2k"}</div>{p.tagline && <small>{p.tagline}</small>}<small>{p.legal || "© clem2k"}</small></div>
      {(p.columns || []).map((col) => (
        <nav key={col.title} aria-label={col.title}><h2 className="ck-footer-title" aria-label={col.title}>{col.title}</h2>{col.links.map((l) => <a key={l.label} href={l.href || "#"}>{l.label}</a>)}</nav>
      ))}
    </footer>
  );
}

export function Hero(p) {
  return (
    <section className={cx("ck-hero", p.className)}>
      <div>
        {p.eyebrow && <div className="ck-hero-eyebrow"><Caps>{p.eyebrow}</Caps></div>}
        <h1><span className="p" aria-hidden="true">&gt; </span>{p.title}</h1>
        {p.text && <p>{p.text}</p>}
        {p.actions && <div className="ck-hero-actions">{p.actions}</div>}
      </div>
      {p.aside && <div>{p.aside}</div>}
    </section>
  );
}
