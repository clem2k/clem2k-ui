import React from "react";
import { cx, omit, useCtl } from "./util.js";
import { Icon } from "./primitives.jsx";

const MESSAGES = {
  valueMissing: () => "champ obligatoire",
  typeMismatch: (el) => (el.type === "email" ? "adresse e-mail invalide" : el.type === "url" ? "adresse web invalide" : "format invalide"),
  tooShort: (el) => `au moins ${el.minLength} caractères`,
  tooLong: (el) => `au plus ${el.maxLength} caractères`,
  rangeUnderflow: (el) => `minimum ${el.min}`,
  rangeOverflow: (el) => `maximum ${el.max}`,
  stepMismatch: () => "valeur non autorisée",
  patternMismatch: (el) => el.title || "format invalide",
  badInput: () => "valeur invalide",
};

/**
 * Native constraint validation (required, type, pattern, min/max…) shown the clem2k way:
 * checked on blur and on form submit, French messages, browser bubble suppressed.
 * `messages` overrides a message per ValidityState key; `error` (prop) always wins.
 */
function useValidation(p) {
  const [msg, setMsg] = React.useState(null);
  const check = (el, show) => {
    if (el.validity.valid) { setMsg(null); return; }
    if (!show) return;
    const key = Object.keys(MESSAGES).find((k) => el.validity[k]) || "badInput";
    const custom = p.messages && p.messages[key];
    setMsg(custom || MESSAGES[key](el));
  };
  return {
    message: p.error || msg,
    handlers: {
      onInvalid: (e) => { e.preventDefault(); check(e.currentTarget, true); if (p.onInvalid) p.onInvalid(e); },
      onBlur: (e) => { check(e.currentTarget, true); if (p.onBlur) p.onBlur(e); },
      onChange: (e) => { if (msg) check(e.currentTarget, true); if (p.onChange) p.onChange(e); },
    },
  };
}

function Field(p, id, makeControl) {
  const helpId = (p.error || p.help) ? id + "-help" : undefined;
  return (
    <div className={cx("ck-field", p.className)}>
      {p.label && <label className="ck-label" htmlFor={id}>{p.label}{p.required && <span className="ck-required"> (obligatoire)</span>}</label>}
      {makeControl(helpId)}
      {helpId && <span id={helpId} className={cx("ck-help", p.error && "ck-help-err")}>{p.error ? "[err] " + p.error : p.help}</span>}
    </div>
  );
}
const FP = ["label", "help", "error", "className", "prompt", "options", "messages", "onInvalid", "onBlur", "onChange"];

export function TextField(p) {
  const auto = React.useId(); const id = p.id || auto;
  const v = useValidation(p);
  return Field({ ...p, error: v.message }, id, (helpId) => {
    const input = <input type="text" {...omit(p, FP)} {...v.handlers} id={id} className="ck-input" aria-describedby={helpId} aria-invalid={v.message ? true : undefined} />;
    return p.prompt ? <div className="ck-prompt">{input}</div> : input;
  });
}

export function TextArea(p) {
  const auto = React.useId(); const id = p.id || auto;
  const v = useValidation(p);
  return Field({ ...p, error: v.message }, id, (helpId) => <textarea {...omit(p, FP)} {...v.handlers} id={id} className="ck-input" aria-describedby={helpId} aria-invalid={v.message ? true : undefined} />);
}

export function Select(p) {
  const auto = React.useId(); const id = p.id || auto;
  const v = useValidation(p);
  return Field({ ...p, error: v.message }, id, (helpId) =>
    <select {...omit(p, FP)} {...v.handlers} id={id} className="ck-input" aria-describedby={helpId} aria-invalid={v.message ? true : undefined}>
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
    <div className={cx("ck-search", p.onGlass && "ck-on-glass", p.className)} role="search" aria-label={p.label || "Rechercher"}>
      <Icon name="search" size={12} />
      <input type="search" placeholder="Rechercher…" aria-label={p.label || "Rechercher"} {...omit(p, ["onGlass", "className", "label"])} className="ck-input" />
    </div>
  );
}
