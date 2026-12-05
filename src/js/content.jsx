import React from "react";
import { cx } from "./util.js";
import { Icon, Caps } from "./primitives.jsx";
import { Button } from "./actions.jsx";

export const TONE = { ok: "[ok]", warn: "[warn]", info: "[info]", err: "[err]" };

export function Card(p) {
  const T = p.href ? "a" : "article";
  const H = "h" + (p.level || 3);
  return (
    <T className={cx("ck-card", p.className)} href={p.href}>
      {p.meta && <div className="ck-card-meta">{p.meta}</div>}
      {p.title && <H className="ck-card-title">{p.title}</H>}
      {p.children && <p>{p.children}</p>}
      {p.actions && <div className="ck-card-actions">{p.actions}</div>}
    </T>
  );
}

export function Badge(p) {
  const t = p.tone || "neutral";
  return <span className={cx("ck-badge", "ck-badge-" + t, p.solid && "ck-badge-solid", p.className)}>{p.icon && <Icon name={p.icon} size={12} />}<Caps>{p.children}</Caps></span>;
}

export function Avatar(p) {
  const s = p.size || 40;
  return (
    <span className={cx("ck-avatar", p.bot && "ck-avatar-bot", p.className)} style={{ width: s, height: s, fontSize: s * 0.38 }}
      role="img" aria-label={(p.name || "avatar") + (p.bot ? " (bot)" : "") + (p.online ? ", en ligne" : "")}>
      {p.src ? <img src={p.src} alt="" /> : <span aria-hidden="true">{(p.name || "?").slice(0, 2).toLowerCase()}</span>}
      {p.online && <span className="ck-avatar-status" aria-hidden="true" />}
    </span>
  );
}

/** Long-form reading container: Atkinson Hyperlegible Next, 17/28, 68ch max; headings and code stay mono. */
export function Prose(p) {
  const T = p.as || "div";
  return <T className={cx("ck-prose", p.className)} lang={p.lang}>{p.lead && <p className="ck-lead">{p.lead}</p>}{p.children}</T>;
}

export function Kbd(p) { return <kbd className="ck-kbd">{p.children}</kbd>; }

export function Table(p) {
  const cols = p.columns || [];
  return (
    <table className={cx("ck-table", p.className)}>
      {p.caption && <caption className="ck-help">{p.caption}</caption>}
      <thead><tr>{cols.map((c) => <th key={c.key} scope="col" className={c.numeric ? "ck-num" : undefined} aria-label={typeof c.label === "string" ? c.label : undefined}>{c.label}</th>)}</tr></thead>
      <tbody>
        {(p.rows || []).map((r, i) => {
          const id = r.id !== undefined ? r.id : i;
          return <tr key={id} aria-selected={p.selected === id ? true : undefined}>{cols.map((c) => <td key={c.key} className={c.numeric ? "ck-num" : undefined}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>;
        })}
      </tbody>
    </table>
  );
}

export function CodeBlock(p) {
  const lines = String(p.code || "").replace(/\n$/, "").split("\n");
  const [copied, setCopied] = React.useState(false);
  function copy() {
    try { navigator.clipboard.writeText(p.code).catch(() => {}); } catch (e) { /* clipboard unavailable */ }
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  }
  return (
    <figure className={cx("ck-code", p.className)}>
      {(p.title || p.copy !== false) && (
        <figcaption className="ck-code-head"><span><Caps>{p.title || p.lang || "code"}</Caps></span>
          {p.copy !== false && <Button size="sm" variant="ghost" onClick={copy} aria-live="polite">{copied ? "copié" : "copier"}</Button>}
        </figcaption>
      )}
      <pre tabIndex={0}><code>{lines.map((l, i) => <span key={i} className={p.lineNumbers === false ? undefined : "ln"}>{l || " "}{"\n"}</span>)}</code></pre>
    </figure>
  );
}

export function Terminal(p) {
  return (
    <div className={cx("ck-term", p.className)} role="log" aria-label={p.label || "Terminal"}>
      {(p.lines || []).map((l, i) => typeof l === "string" ? <div key={i}>{l}</div> : (
        <div key={i}>
          {l.prompt !== undefined && <span className="p">{(l.prompt || "$") + " "}</span>}
          {l.tone && <span className={l.tone}>{TONE[l.tone] || ""}</span>}{l.tone ? " " : null}{l.text}
        </div>
      ))}
      {p.cursor !== false && <div aria-hidden="true"><span className="p">{(p.prompt || "$") + " "}</span><span className="ck-cursor" /></div>}
    </div>
  );
}

export function EmptyState(p) {
  return (
    <div className={cx("ck-empty", p.className)}>
      <Icon name={p.icon || "folder"} size={48} />
      <h3 className="ck-empty-title">{p.title}</h3>
      {p.text && <p>{p.text}</p>}
      {p.action}
    </div>
  );
}
