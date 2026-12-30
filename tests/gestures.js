// Touch and back-gesture helpers for the jsdom tests (React and vanilla).
/** One-finger swipe in jsdom (which has no layout: heights are 0, so any distance past 0 counts as far). */
export function swipe(el, dy, { dx = 0, ms = 300 } = {}) {
  const at = (type, x, y, t) => { const e = new Event(type, { bubbles: true, cancelable: true }); Object.defineProperty(e, "timeStamp", { value: t }); e.touches = type === "touchend" ? [] : [{ clientX: x, clientY: y }]; el.dispatchEvent(e); };
  at("touchstart", 100, 100, 0); at("touchmove", 100 + dx / 2, 100 + dy / 2, ms / 2); at("touchmove", 100 + dx, 100 + dy, ms); at("touchend", 0, 0, ms + 200);
}

/** Stand-in for the browser's CloseWatcher (absent from jsdom): back() is the Android back gesture. */
export function fakeCloseWatcher() {
  const live = [];
  window.CloseWatcher = class { constructor() { live.push(this); } destroy() { const i = live.indexOf(this); if (i >= 0) live.splice(i, 1); } };
  return { live, back() { const w = live.pop(); if (w) w.onclose(); }, restore() { delete window.CloseWatcher; } };
}
