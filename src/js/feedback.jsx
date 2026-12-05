import React from "react";
import * as RAC from "react-aria-components";
import { cx } from "./util.js";
import { Glass, Icon } from "./primitives.jsx";
import { IconButton } from "./actions.jsx";
import { TONE } from "./content.jsx";

const AICON = { ok: "check", warn: "warning", info: "info", err: "error" };

export function Alert(p) {
  const t = p.tone || "info";
  return (
    <div className={cx("ck-alert", "ck-alert-" + t, p.className)} role={t === "err" ? "alert" : "status"}>
      <Icon name={AICON[t]} size={12} />
      <div>{p.title && <strong>{TONE[t] + " " + p.title}</strong>}{p.children}</div>
    </div>
  );
}

export function Toast(p) {
  const t = p.tone || "ok";
  return (
    <Glass shape="lg" className={cx("ck-toast", "ck-toast-" + t, p.className)} role={t === "err" ? "alert" : "status"}>
      <Icon name={AICON[t] || "check"} size={12} />
      <div className="ck-toast-body"><span className="ck-sr">{TONE[t]} </span>{p.children}</div>
      {p.action}
      {p.onClose && <IconButton icon="close" label="Fermer la notification" size="sm" onClick={p.onClose} />}
    </Glass>
  );
}

export function Progress(p) {
  const ind = p.value === undefined || p.value === null;
  const v = Math.max(0, Math.min(100, p.value || 0));
  return (
    <div className={cx("ck-progress", ind && "ck-progress-ind", p.className)} role="progressbar"
      aria-valuenow={ind ? undefined : v} aria-valuemin={0} aria-valuemax={100} aria-label={p.label || "Progression"}>
      {(p.label || !ind) && <div className="ck-progress-top" aria-hidden="true"><span>{p.label}</span>{!ind && <b>{Math.round(v)}%</b>}</div>}
      <div className="ck-progress-track"><div className="ck-progress-fill" style={ind ? undefined : { width: v + "%" }} /></div>
    </div>
  );
}

const SPIN = "|/-\\";
export function Spinner(p) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % 4), 120);
    return () => clearInterval(t);
  }, []);
  return <span className={cx("ck-spinner", p.className)} role="status"><span aria-hidden="true">{SPIN[i]}</span>{p.label || "chargement…"}</span>;
}

export function Skeleton(p) {
  return <div className={cx("ck-skel", p.className)} aria-hidden="true" style={{ width: p.width || "100%", height: p.height || 16, borderRadius: p.circle ? 999 : undefined }} />;
}

/** Tooltip on hover (after `delay`) and on keyboard focus. Children: a clem2k Button / IconButton (or any react-aria trigger). */
export function Tooltip(p) {
  const ctl = p.open !== undefined ? { isOpen: p.open } : {};
  return (
    <RAC.TooltipTrigger delay={p.delay ?? 600} {...ctl}>
      {p.children}
      <RAC.Tooltip placement={p.placement || "top"} offset={8} className="ck-glass ck-glass-lg ck-tooltip">{p.content}</RAC.Tooltip>
    </RAC.TooltipTrigger>
  );
}

/**
 * Modal dialog: focus trapped inside, restored on close, Esc and outside click close it (unless dismissable=false).
 * Controlled with open/onClose, or self-managed with `trigger`. `actions` may be a function (close) => nodes.
 */
export function Dialog(p) {
  const dismissable = p.dismissable !== false;
  const overlay = (
    <RAC.ModalOverlay isDismissable={dismissable} isKeyboardDismissDisabled={!dismissable} className="ck-overlay"
      {...(p.trigger ? {} : { isOpen: !!p.open, onOpenChange: (o) => { if (!o && p.onClose) p.onClose(); } })}>
      <RAC.Modal className="ck-modal">
        <RAC.Dialog role={p.role || "dialog"} aria-label={p.title ? undefined : p.label || "Boîte de dialogue"} className={cx("ck-glass ck-dialog", p.className)}>
          {({ close }) => (
            <>
              {p.title && <RAC.Heading slot="title" className="ck-dialog-title">{p.title}</RAC.Heading>}
              <div className="ck-dialog-body">{typeof p.children === "function" ? p.children(close) : p.children}</div>
              {p.actions && <div className="ck-dialog-actions">{typeof p.actions === "function" ? p.actions(close) : p.actions}</div>}
            </>
          )}
        </RAC.Dialog>
      </RAC.Modal>
    </RAC.ModalOverlay>
  );
  if (!p.trigger) return overlay;
  const ctl = p.open !== undefined ? { isOpen: p.open, onOpenChange: (o) => { if (!o && p.onClose) p.onClose(); } } : {};
  return <RAC.DialogTrigger {...ctl}>{p.trigger}{overlay}</RAC.DialogTrigger>;
}
