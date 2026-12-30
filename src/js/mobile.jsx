import React from "react";
import * as RAC from "react-aria-components";
import { cx, useCtl } from "./util.js";
import { Glass, Icon } from "./primitives.jsx";
import { Dialog } from "./feedback.jsx";

/**
 * Bottom tab bar for phone apps: 3 to 5 destinations, glass, icon + word, the current one in neon.
 * Items are links (href) or buttons (onClick). `fixed` pins it above the home indicator (safe area).
 */
export function TabBar(p) {
  const items = p.items || [];
  return (
    <Glass as="nav" shape="xl" className={cx("ck-tabbar", p.fixed && "ck-tabbar-fixed", p.className)} aria-label={p.label || "Navigation principale"}>
      {items.map((it) => {
        const T = it.href ? "a" : "button";
        const name = it.label + (it.count ? `, ${it.count} nouveaux` : "");
        return (
          <T key={it.label} className="ck-tabbar-item" href={it.href} type={it.href ? undefined : "button"}
            aria-current={it.current ? "page" : undefined} aria-label={it.count ? name : undefined}
            onClick={it.onClick ? (e) => { if (!it.href) e.preventDefault(); it.onClick(e); } : undefined}>
            <span className="ck-tabbar-icon"><Icon name={it.icon} size={24} />{it.count ? <span className="ck-count-badge" aria-hidden="true">{it.count > 99 ? "99+" : it.count}</span> : null}</span>
            <span className="ck-tabbar-label" aria-hidden={it.count ? "true" : undefined}>{it.label}</span>
          </T>
        );
      })}
    </Glass>
  );
}

/** Filter chip (« puce »): a toggle, square (radius-sm), check mark when selected. Not a Badge: Badge is a label. */
export function Chip(p) {
  const [on, setOn] = useCtl(p.selected, !!p.defaultSelected, p.onChange);
  return (
    <RAC.ToggleButton isSelected={on} onChange={setOn} isDisabled={p.disabled} className={cx("ck-chip", p.className)}>
      {on ? <Icon name="check" size={12} /> : p.icon ? <Icon name={p.icon} size={12} /> : null}{p.children}
    </RAC.ToggleButton>
  );
}

/**
 * List of rows for phone screens: opaque, line separators, 56px rows (48px touch target or more).
 * items: { title, text?, icon?, meta?, href?, onClick?, selected?, chevron? }.
 */
export function List(p) {
  return (
    <ul className={cx("ck-list", p.className)} aria-label={p.label}>
      {(p.items || []).map((it, i) => {
        const T = it.href ? "a" : it.onClick ? "button" : "div";
        return (
          <li key={it.id ?? i}>
            <T className={cx("ck-list-item", (it.href || it.onClick) && "ck-list-action")} href={it.href} type={T === "button" ? "button" : undefined}
              onClick={it.onClick} aria-current={it.selected ? "true" : undefined}>
              {it.icon && <Icon name={it.icon} size={24} />}
              {/* hidden commas: a screen reader reads « traefik, reverse proxy, 64 Mo », not « traefikreverse proxy64 Mo » */}
              <span className="ck-list-body"><span className="ck-list-title">{it.title}</span>{it.text && <><span className="ck-sr">, </span><span className="ck-list-text">{it.text}</span></>}</span>
              {it.meta !== undefined && <><span className="ck-sr">, </span><span className="ck-list-meta">{it.meta}</span></>}
              {(it.chevron ?? Boolean(it.href || it.onClick)) && <Icon name="chevron-right" size={12} className="ck-list-chevron" />}
            </T>
          </li>
        );
      })}
    </ul>
  );
}

/** Floating action button: the screen's one main action, neon pill, the only element with a glow. `label` is required (read, and shown when `extended`). */
export function Fab(p) {
  return (
    <RAC.Button aria-label={p.extended ? undefined : p.label} onPress={p.onClick || p.onPress} isDisabled={p.disabled}
      className={cx("ck-btn ck-btn-primary ck-fab", p.extended && "ck-fab-extended", p.fixed && "ck-fab-fixed", p.className)}>
      <Icon name={p.icon || "plus"} size={24} />{p.extended && p.label}
    </RAC.Button>
  );
}

/** Bottom sheet: a Dialog that rises from the bottom edge (same props as Dialog). Glass shell, long content on opaque bg-200. */
export function Sheet(p) {
  return <Dialog {...p} sheet />;
}
