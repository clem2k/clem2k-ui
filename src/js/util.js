import React from "react";
import PACKED from "./icons.gen.js";

/** 12x12 grids: each row packed as 3 hex digits (see scripts/build.py). */
const GRIDS = Object.fromEntries(Object.entries(PACKED).map(([k, v]) => [k,
  Array.from({ length: 12 }, (_, y) => parseInt(v.slice(y * 3, y * 3 + 3), 16).toString(2).padStart(12, "0").replace(/1/g, "#").replace(/0/g, "."))]));

export function cx(...parts) { return parts.filter(Boolean).join(" "); }
export function omit(obj, keys) { const out = {}; for (const k in obj) if (!keys.includes(k)) out[k] = obj[k]; return out; }

/** Controlled-or-uncontrolled state: returns [value, setValue]. */
export function useCtl(value, defaultValue, onChange) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const set = React.useCallback((v) => { if (!controlled) setInner(v); if (onChange) onChange(v); }, [controlled, onChange]);
  return [controlled ? value : inner, set];
}

/** Map our onClick prop to react-aria's onPress (which receives a PressEvent). */
export function pressProps(p) {
  const out = {};
  if (p.onClick || p.onPress) out.onPress = (e) => { if (p.onPress) p.onPress(e); if (p.onClick) p.onClick(e); };
  if (p.disabled !== undefined || p.isDisabled !== undefined) out.isDisabled = !!(p.disabled || p.isDisabled);
  return out;
}
export const PRESS_KEYS = ["onClick", "onPress", "disabled", "isDisabled"];

/**
 * Overlays (Dialog, Menu popover, CommandPalette) carry hidden "dismiss" buttons announced by screen readers.
 * clem2k interfaces are French: use the page's lang if it has one, French otherwise.
 */
export function uiLocale(p) {
  if (p && p.locale) return p.locale;
  const lang = typeof document !== "undefined" && document.documentElement.lang;
  return lang || "fr-FR";
}

/**
 * Overlays opened before the web fonts arrive (a Tooltip with open, a menu at load) were measured with the fallback
 * font: once the fonts are in, a resize event makes React Aria place them again.
 */
if (typeof document !== "undefined" && document.fonts && document.fonts.addEventListener) {
  document.fonts.addEventListener("loadingdone", () => window.dispatchEvent(new Event("resize")));
}

export { GRIDS };
