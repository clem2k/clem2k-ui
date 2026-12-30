import React from "react";
import * as RAC from "react-aria-components";
import { cx, uiLocale } from "./util.js";
import { Glass, Icon } from "./primitives.jsx";
import { IconButton } from "./actions.jsx";
import { TONE } from "./content.jsx";
import { closeOnBack, swipeToClose } from "../shared/overlay-gestures.js";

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

const ToastCtx = React.createContext(null);
let globalToast = null;

/**
 * Notification centre: wrap the app once. useToast().show(message, { tone, action, duration }) or, from
 * plain scripts, window.clem2k.toast(message, options). Max 3 visible, newest at the bottom; they close
 * after `duration` ms (5000; errors stay until closed); the timer pauses while hovered or focused.
 */
export function ToastProvider(p) {
  const [items, setItems] = React.useState([]);
  const timers = React.useRef({});
  const remove = React.useCallback((id) => { clearTimeout(timers.current[id]); setItems((xs) => xs.filter((x) => x.id !== id)); }, []);
  const arm = React.useCallback((t) => {
    if (t.duration === Infinity) return;
    clearTimeout(timers.current[t.id]);
    timers.current[t.id] = setTimeout(() => remove(t.id), t.duration);
  }, [remove]);
  const show = React.useCallback((message, o = {}) => {
    const tone = o.tone || "ok";
    const t = { id: Math.random().toString(36).slice(2), message, tone, action: o.action,
      duration: o.duration ?? (tone === "err" ? Infinity : 5000) };
    setItems((xs) => [...xs, t].slice(-(p.max || 3)));
    arm(t);
    return t.id;
  }, [arm, p.max]);
  const api = React.useMemo(() => ({ show, close: remove }), [show, remove]);
  React.useEffect(() => { globalToast = api; return () => { if (globalToast === api) globalToast = null; }; }, [api]);
  return (
    <ToastCtx.Provider value={api}>
      {p.children}
      <section className="ck-toasts" aria-label={p.label || "Notifications"}>
        {items.map((t) => (
          <div key={t.id} onMouseEnter={() => clearTimeout(timers.current[t.id])} onMouseLeave={() => arm(t)}
            onFocus={() => clearTimeout(timers.current[t.id])} onBlur={() => arm(t)}>
            <Toast tone={t.tone} action={t.action} onClose={() => remove(t.id)}>{t.message}</Toast>
          </div>
        ))}
      </section>
    </ToastCtx.Provider>
  );
}
export function useToast() {
  const ctx = React.useContext(ToastCtx);
  if (!ctx) throw new Error("useToast() needs a <ToastProvider> above it");
  return ctx;
}
export function toast(message, options) {
  if (!globalToast) throw new Error("clem2k.toast() needs a <ToastProvider> mounted in the page");
  return globalToast.show(message, options);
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

/**
 * Tooltip on hover (after `delay`) and on keyboard focus. Children: a clem2k Button / IconButton (or any react-aria trigger).
 * When the text only repeats the trigger's name (an IconButton's label), it is shown but not read a second time.
 */
export function Tooltip(p) {
  const ctl = p.open !== undefined ? { isOpen: p.open } : {};
  const kid = React.isValidElement(p.children) ? p.children.props : {};
  const name = kid.label || kid["aria-label"] || (typeof kid.children === "string" ? kid.children : "");
  const repeat = p["aria-hidden"] || (typeof p.content === "string" && name && name.startsWith(p.content));
  const content = repeat ? <span aria-hidden="true">{p.content}</span> : p.content;
  return (
    <RAC.TooltipTrigger delay={p.delay ?? 600} {...ctl}>
      {p.children}
      <RAC.Tooltip placement={p.placement || "top"} offset={8} className="ck-glass ck-glass-lg ck-tooltip">{content}</RAC.Tooltip>
    </RAC.TooltipTrigger>
  );
}

/** Dialog content; with `dismissable`, also closes on the Android back gesture, and for a sheet on a swipe down or its close button. */
function DialogContent({ p, close, dismissable }) {
  const body = React.useRef(null);
  const closeRef = React.useRef(close);
  closeRef.current = close;
  React.useEffect(() => {
    if (!dismissable) return undefined;
    const panel = body.current.closest(".ck-dialog"), shut = () => closeRef.current();
    const undo = [closeOnBack(panel, shut), p.sheet && swipeToClose(panel, shut)];
    return () => undo.forEach((f) => f && f());
  }, [dismissable, p.sheet]);
  return (
    <>
      {p.sheet && dismissable && <IconButton icon="close" label="Fermer" size="sm" className="ck-sheet-close" onClick={close} />}
      {p.title && <RAC.Heading slot="title" className="ck-dialog-title">{p.title}</RAC.Heading>}
      <div ref={body} className="ck-dialog-body">{typeof p.children === "function" ? p.children(close) : p.children}</div>
      {p.actions && <div className="ck-dialog-actions">{typeof p.actions === "function" ? p.actions(close) : p.actions}</div>}
    </>
  );
}

/**
 * Modal dialog: focus trapped inside, restored on close, Esc and outside click close it (unless dismissable=false).
 * `sheet`: a bottom sheet for phones (full width, rounded top, scrolls past 85% of the screen height),
 * with a close button and swipe down to close. The Android back gesture closes both (Chrome, Edge).
 * Controlled with open/onClose, or self-managed with `trigger`. `actions` may be a function (close) => nodes.
 */
export function Dialog(p) {
  const dismissable = p.dismissable !== false;
  const overlay = (
    <RAC.ModalOverlay isDismissable={dismissable} isKeyboardDismissDisabled={!dismissable} className={cx("ck-overlay", p.sheet && "ck-overlay-sheet")}
      {...(p.trigger ? {} : { isOpen: !!p.open, onOpenChange: (o) => { if (!o && p.onClose) p.onClose(); } })}>
      <RAC.Modal className="ck-modal">
        <RAC.Dialog role={p.role || "dialog"} aria-label={p.title ? undefined : p.label || "Boîte de dialogue"} className={cx("ck-glass ck-dialog", p.sheet && "ck-sheet", p.className)}>
          {({ close }) => <DialogContent p={p} close={close} dismissable={dismissable} />}
        </RAC.Dialog>
      </RAC.Modal>
    </RAC.ModalOverlay>
  );
  const locale = uiLocale(p);
  if (!p.trigger) return <RAC.I18nProvider locale={locale}>{overlay}</RAC.I18nProvider>;
  const ctl = p.open !== undefined ? { isOpen: p.open, onOpenChange: (o) => { if (!o && p.onClose) p.onClose(); } } : {};
  return <RAC.I18nProvider locale={locale}><RAC.DialogTrigger {...ctl}>{p.trigger}{overlay}</RAC.DialogTrigger></RAC.I18nProvider>;
}
