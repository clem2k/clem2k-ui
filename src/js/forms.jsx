import React from "react";
import { cx, omit, useCtl } from "./util.js";
import { Icon } from "./primitives.jsx";

function Field(p, id, makeControl) {
  const helpId = (p.error || p.help) ? id + "-help" : undefined;
  return (
    <div className={cx("ck-field", p.className)}>
      {p.label && <label className="ck-label" htmlFor={id}>{p.label}</label>}
      {makeControl(helpId)}
      {helpId && <span id={helpId} className={cx("ck-help", p.error && "ck-help-err")}>{p.error ? "[err] " + p.error : p.help}</span>}
    </div>
  );
}
const FP = ["label", "help", "error", "className", "prompt", "options"];

export function TextField(p) {
  const auto = React.useId(); const id = p.id || auto;
  return Field(p, id, (helpId) => {
    const input = <input type="text" {...omit(p, FP)} id={id} className="ck-input" aria-describedby={helpId} aria-invalid={p.error ? true : undefined} />;
    return p.prompt ? <div className="ck-prompt">{input}</div> : input;
  });
}

export function TextArea(p) {
  const auto = React.useId(); const id = p.id || auto;
  return Field(p, id, (helpId) => <textarea {...omit(p, FP)} id={id} className="ck-input" aria-describedby={helpId} aria-invalid={p.error ? true : undefined} />);
}

export function Select(p) {
  const auto = React.useId(); const id = p.id || auto;
  return Field(p, id, (helpId) =>
    <select {...omit(p, FP)} id={id} className="ck-input" aria-describedby={helpId} aria-invalid={p.error ? true : undefined}>
      {(p.options || []).map((x) => { const v = x && x.value !== undefined ? x.value : x; return <option key={v} value={v}>{x && x.label !== undefined ? x.label : x}</option>; })}
    </select>);
}

export function Checkbox(p) {
  return <label className={cx("ck-check", p.className)}><input type="checkbox" {...omit(p, ["label", "className"])} />{p.label}</label>;
}

export function RadioGroup(p) {
  const name = React.useId();
  const [value, setValue] = useCtl(p.value, p.defaultValue, p.onChange);
  return (
    <fieldset className={cx("ck-radios", p.className)}>
      {p.label && <legend className="ck-label">{p.label}</legend>}
      {(p.options || []).map((x) => {
        const v = x && x.value !== undefined ? x.value : x;
        return <label key={v} className="ck-check"><input type="radio" name={name} value={v} checked={value === v} onChange={() => setValue(v)} />{x && x.label !== undefined ? x.label : x}</label>;
      })}
    </fieldset>
  );
}

export function Slider(p) {
  const min = p.min ?? 0, max = p.max ?? 100;
  const [value, setValue] = useCtl(p.value, p.defaultValue ?? (min + max) / 2, p.onChange);
  const id = React.useId();
  const pct = ((value - min) / (max - min)) * 100;
  const shown = p.format ? p.format(value) : value;
  return (
    <div className={cx("ck-slider", p.className)}>
      <div className="ck-slider-top"><label className="ck-label" htmlFor={id}>{p.label}</label><output className="ck-slider-val" htmlFor={id}>{shown}</output></div>
      <input id={id} type="range" min={min} max={max} step={p.step || 1} value={value} aria-valuetext={String(shown)}
        style={{ "--p": pct + "%" }} onChange={(e) => setValue(Number(e.target.value))} />
    </div>
  );
}

export function SearchField(p) {
  return (
    <div className={cx("ck-search", p.onGlass && "ck-on-glass", p.className)} role="search">
      <Icon name="search" size={12} />
      <input type="search" placeholder="Rechercher…" aria-label={p.label || "Rechercher"} {...omit(p, ["onGlass", "className", "label"])} className="ck-input" />
    </div>
  );
}
