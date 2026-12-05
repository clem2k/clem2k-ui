// clem2k vanilla — behaviours added to plain markup by event delegation (works for HTML inserted later, htmx included).

/* Field validation: native constraints (required, type, pattern, min/max…) shown the clem2k way, as in React:
 * checked on blur and on submit, French messages in the field's .ck-help, the browser bubble suppressed.
 * Override a message with data-msg-<key> on the input, e.g. data-msg-value-missing="donne un nom". */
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
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
let seq = 0;

function fieldOf(el) { return el.matches && el.matches(".ck-field .ck-input") ? el.closest(".ck-field") : null; }

function setError(el, msg) {
  const f = fieldOf(el);
  let help = f.querySelector(".ck-help");
  if (msg) {
    if (!help) {
      if (!el.id) el.id = "ck-f" + (++seq);
      help = document.createElement("span");
      help.className = "ck-help";
      help.id = el.id + "-help";
      help.dataset.ckAdded = "";
      f.append(help);
    }
    if (help.dataset.help === undefined && !help.classList.contains("ck-help-err")) help.dataset.help = help.textContent;
    help.classList.add("ck-help-err");
    help.textContent = "[err] " + msg;
    el.setAttribute("aria-invalid", "true");
    if (!help.id) help.id = (el.id || "ck-f" + (++seq)) + "-help";
    if (!(el.getAttribute("aria-describedby") || "").split(" ").includes(help.id)) el.setAttribute("aria-describedby", ((el.getAttribute("aria-describedby") || "") + " " + help.id).trim());
  } else if (help && help.classList.contains("ck-help-err")) {
    el.removeAttribute("aria-invalid");
    if (help.dataset.ckAdded !== undefined) {
      el.setAttribute("aria-describedby", (el.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== help.id).join(" "));
      if (!el.getAttribute("aria-describedby")) el.removeAttribute("aria-describedby");
      help.remove();
    } else {
      help.classList.remove("ck-help-err");
      help.textContent = help.dataset.help || "";
      delete help.dataset.help;
    }
  }
}

export function check(el) {
  if (el.validity.valid) { setError(el, null); return true; }
  const key = Object.keys(MESSAGES).find((k) => el.validity[k]) || "badInput";
  setError(el, el.getAttribute("data-msg-" + kebab(key)) || MESSAGES[key](el));
  return false;
}

function onInvalid(e) { if (fieldOf(e.target)) { e.preventDefault(); check(e.target); } }
function onBlur(e) { if (fieldOf(e.target) && (!e.target.validity.valid || e.target.getAttribute("aria-invalid") === "true")) check(e.target); }
function onInput(e) { if (fieldOf(e.target) && e.target.getAttribute("aria-invalid") === "true") check(e.target); }

/* Dialog triggers: <button data-ck-dialog="id"> opens <ck-dialog id="id">; <button data-ck-palette="id"> opens a modal palette. */
function onClick(e) {
  const t = e.target.closest && e.target.closest("[data-ck-dialog],[data-ck-palette]");
  if (!t) return;
  const target = document.getElementById(t.getAttribute("data-ck-dialog") || t.getAttribute("data-ck-palette"));
  if (target && target.show) target.show();
}

let installed = false;
export function enhance(doc = document) {
  if (installed) return;
  installed = true;
  doc.addEventListener("invalid", onInvalid, true);
  doc.addEventListener("focusout", onBlur);
  doc.addEventListener("input", onInput);
  doc.addEventListener("click", onClick);
}
