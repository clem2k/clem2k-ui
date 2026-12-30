import React from "react";
import * as RAC from "react-aria-components";
import { cx, omit, useCtl, pressProps, PRESS_KEYS } from "./util.js";
import { Icon } from "./primitives.jsx";

/** Square action button (react-aria Button: works as a trigger for Menu, Dialog, Tooltip). */
export const Button = React.forwardRef(function Button(p, ref) {
  const v = p.variant || "secondary";
  return (
    <RAC.Button ref={ref} type={p.type || "button"} {...omit(p, ["variant", "size", "icon", "className", "children", "type", ...PRESS_KEYS])} {...pressProps(p)}
      className={cx("ck-btn", "ck-btn-" + v, p.size && "ck-btn-" + p.size, p.className)}>
      {p.icon && <Icon name={p.icon} size={12} />}{p.children}
    </RAC.Button>
  );
});

/** `count`: a number badge on the icon (unread, notifications), read with the label (« Messages, 3 nouveaux »). */
export const IconButton = React.forwardRef(function IconButton(p, ref) {
  const v = p.variant || "ghost";
  return (
    <RAC.Button ref={ref} {...omit(p, ["variant", "size", "icon", "label", "className", "count", ...PRESS_KEYS])} {...pressProps(p)}
      aria-label={p.label + (p.count ? `, ${p.count} nouveaux` : "")} className={cx("ck-btn", "ck-iconbtn", "ck-btn-" + v, p.size && "ck-btn-" + p.size, p.className)}>
      <Icon name={p.icon} size={p.size === "sm" ? 12 : 24} />
      {p.count ? <span className="ck-count-badge" aria-hidden="true">{p.count > 99 ? "99+" : p.count}</span> : null}
    </RAC.Button>
  );
});

function optionValue(x) { return x && x.value !== undefined ? x.value : x; }
function optionLabel(x) { return x && x.label !== undefined ? x.label : x; }

/** Exclusive choice between 2-5 views, glass pill; arrow keys move between options. */
export function SegmentedControl(p) {
  const opts = p.options || [];
  const [value, setValue] = useCtl(p.value, p.defaultValue !== undefined ? p.defaultValue : optionValue(opts[0]), p.onChange);
  return (
    <RAC.ToggleButtonGroup aria-label={p.label} selectionMode="single" disallowEmptySelection
      selectedKeys={new Set([value])} onSelectionChange={(keys) => { const k = [...keys][0]; if (k !== undefined) setValue(k); }}
      className={cx("ck-glass ck-glass-pill ck-seg", p.className)}>
      {opts.map((x) => <RAC.ToggleButton key={optionValue(x)} id={optionValue(x)}>{optionLabel(x)}</RAC.ToggleButton>)}
    </RAC.ToggleButtonGroup>
  );
}

/** On/off with immediate effect. */
export function Switch(p) {
  const [checked, setChecked] = useCtl(p.checked, !!p.defaultChecked, p.onChange);
  return (
    <RAC.Switch isSelected={checked} onChange={setChecked} isDisabled={p.disabled} className={cx("ck-switch", p.className)}>
      <span className="ck-switch-track" aria-hidden="true" />{p.label}
    </RAC.Switch>
  );
}
