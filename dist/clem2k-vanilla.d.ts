// Types of clem2k-ui/vanilla (dist/clem2k-vanilla.mjs) and of the <ck-*> elements. Usage: docs/vanilla.md.

export type Tone = "ok" | "warn" | "info" | "err";

export interface ToastOptions {
  tone?: Tone;
  /** Button in the notification: { label, onClick } or your own element. */
  action?: { label: string; onClick?: (e: MouseEvent) => void } | Node;
  /** ms before it closes (5000; errors: Infinity = until closed). */
  duration?: number;
}

/** Register the <ck-*> elements and the delegated behaviours (the classic script calls it itself). */
export function init(): void;
export const version: string;
/** Pixel icon as an <svg> (size snapped to 12 / 24 / 36 / 48). Null for an unknown name. */
export function icon(name: string, size?: number, label?: string): SVGSVGElement | null;
export const iconNames: string[];
/** Create an element: h("div", { class: "x", onclick: fn }, child, "text"). */
export function h(tag: string, attrs?: Record<string, unknown> | null, ...children: unknown[]): HTMLElement;
/** Show a notification; returns its id. */
export function toast(message: string | Node, options?: ToastOptions): string;
export function closeToast(id: string): void;
/** The toast markup alone. */
export function toastElement(message: string | Node, options?: ToastOptions & { onClose?: () => void }): HTMLElement;
/** Tooltip behaviour on any element. */
export function tooltip(trigger: HTMLElement, content: string | (() => string), options?: { delay?: number; placement?: string; open?: boolean }): { show(): void; hide(): void };
/** Modal layer (used by Dialog): page inert, Esc, outside click, focus restored. Returns close(). */
export function modal(panel: HTMLElement, options?: { dismissable?: boolean; top?: boolean; onClose?: () => void; onOpen?: (overlay: HTMLElement) => void }): () => void;
/** Check a .ck-field input now and show / clear its message. True if valid. */
export function validate(input: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean;

/** Common to the <ck-*> elements that render from their children. */
export interface CkElement extends HTMLElement {
  /** Replace the source markup (items, options, tabs…) and render again. */
  update(content: string | Node | Node[]): void;
}
export interface CkTabsElement extends CkElement { value: string; select(value: string): void }
export interface CkSegmentedElement extends CkElement { value: string; select(value: string): void }
export interface CkSwitchElement extends CkElement { checked: boolean; readonly input: HTMLInputElement }
export interface CkMenuElement extends CkElement { open(where?: "first" | "last" | null): void; close(): void; readonly menu: HTMLElement }
export interface CkDialogElement extends CkElement { show(): void; close(): void }
export interface CkPaletteElement extends CkElement { show(): void; close(): void; readonly input: HTMLInputElement }
export interface CkPaginationElement extends CkElement { page: number }
export interface CkSliderElement extends CkElement { readonly input: HTMLInputElement }

declare global {
  interface HTMLElementTagNameMap {
    "ck-tabs": CkTabsElement;
    "ck-segmented": CkSegmentedElement;
    "ck-switch": CkSwitchElement;
    "ck-toolbar": CkElement;
    "ck-tooltip": CkElement;
    "ck-dock": CkElement;
    "ck-menu": CkMenuElement;
    "ck-dialog": CkDialogElement;
    "ck-palette": CkPaletteElement;
    "ck-toasts": CkElement;
    "ck-pagination": CkPaginationElement;
    "ck-slider": CkSliderElement;
    "ck-spinner": CkElement;
    "ck-code": CkElement;
  }
  interface HTMLElementEventMap {
    /** Tabs, SegmentedControl: { value } · Switch: { checked } · Pagination: { page } · Slider: { value } */
    "ck-change": CustomEvent<{ value?: string | number; checked?: boolean; page?: number }>;
    /** Menu: { value } · Dock: { label } */
    "ck-action": CustomEvent<{ value?: string; label?: string }>;
    /** CommandPalette */
    "ck-select": CustomEvent<{ value: string; label: string }>;
    /** Dialog, CommandPalette */
    "ck-close": CustomEvent<undefined>;
  }
  interface Window {
    clem2kVanilla: {
      init: typeof init; version: string; icon: typeof icon; iconNames: string[]; h: typeof h; toast: typeof toast;
      closeToast: typeof closeToast; toastElement: typeof toastElement; tooltip: typeof tooltip; modal: typeof modal; validate: typeof validate;
    };
  }
}
