import React from "react";
import { cx, omit, GRIDS } from "./util.js";

/** Pixel icon drawn from a 12x12 grid; size snaps to 12, 24, 36, 48 so pixels stay crisp. */
export function Icon({ name, size = 24, label, color, className }) {
  const g = GRIDS[name];
  if (!g) return null;
  const s = size < 24 ? 12 : Math.round(size / 12) * 12;
  const rects = [];
  g.forEach((row, y) => {
    let x = 0;
    while (x < 12) {
      if (row[x] === "#") { const x0 = x; while (x < 12 && row[x] === "#") x++; rects.push(<rect key={y + "-" + x0} x={x0 * 2} y={y * 2} width={(x - x0) * 2} height={2} />); }
      else x++;
    }
  });
  return (
    <svg className={cx("ck-icon", className)} width={s} height={s} viewBox="0 0 24 24" fill="currentColor"
      aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}
      style={color ? { color } : undefined}>{rects}</svg>
  );
}
Icon.names = Object.keys(GRIDS);

/**
 * Text shown in capitals by CSS (badges, eyebrows…). Chromium hands the capitalised text to screen readers, which may
 * then spell short words ("UP" → "U, P"): the capitals are shown to the eye only, screen readers get the text as
 * written. Labels, legends, column headers and headings use aria-label instead (their text content stays single).
 * Non-string children are rendered as they are.
 */
export function Caps({ children }) {
  if (typeof children !== "string" && typeof children !== "number") return children ?? null;
  return <><span aria-hidden="true">{children}</span><span className="ck-sr">{children}</span></>;
}

/** The glass material. shape: "xl" (default) | "lg" | "pill". */
export const Glass = React.forwardRef(function Glass(p, ref) {
  const T = p.as || "div";
  return <T ref={ref} {...omit(p, ["as", "shape", "className"])}
    className={cx("ck-glass", p.shape === "lg" && "ck-glass-lg", p.shape === "pill" && "ck-glass-pill", p.className)} />;
});
