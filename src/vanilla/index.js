// clem2k vanilla: the clem2k components without React. Same CSS (dist/clem2k.css), same markup, same accessibility tree.
// Static components are plain HTML with ck- classes (see docs/vanilla.md); interactive ones are <ck-*> custom elements.
import { icon, iconNames, h, modal } from "./core.js";
import { defineAll, toast, closeToast, toastElement, tooltip } from "./widgets.js";
import { enhance, check } from "./enhance.js";

export { icon, iconNames, h, modal, toast, closeToast, toastElement, tooltip, check as validate };
export const version = typeof __VERSION__ === "string" ? __VERSION__ : "dev";

/** Register the <ck-*> elements and the delegated behaviours. The classic script calls it on load. */
export function init() {
  defineAll();
  enhance();
}
