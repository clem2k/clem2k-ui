// Ways to close a Dialog or a Sheet on a phone, shared by the React and the vanilla versions (no dependency).
// Both take the panel and a close() function, and return undo().

/**
 * Android back gesture or button, through the browser's CloseWatcher (Chrome, Edge). No history entry is added, so
 * routers are left alone; browsers without CloseWatcher keep their usual back behaviour.
 */
export function closeOnBack(panel, close) {
  if (typeof window === "undefined" || typeof window.CloseWatcher !== "function") return () => {};
  let watcher, timer, alive = true, escAt = -Infinity;
  // Esc also triggers a CloseWatcher, but the components already handle it (a menu open in the dialog must close first)
  const onKey = (e) => { if (e.key === "Escape") escAt = performance.now(); };
  const covered = () => { const all = document.querySelectorAll(".ck-overlay"); const top = all[all.length - 1]; return !!top && !top.contains(panel); };
  const arm = () => {
    if (!alive) return;
    watcher = new window.CloseWatcher();
    watcher.onclose = () => {
      if (!alive) return;
      if (performance.now() - escAt > 200 && !covered()) close();
      timer = setTimeout(arm, 0);  // a watcher works once: still open (Esc, or the app refused to close), so watch again
    };
  };
  window.addEventListener("keydown", onKey, true);
  arm();
  return () => {
    alive = false;
    clearTimeout(timer);
    window.removeEventListener("keydown", onKey, true);
    if (watcher) watcher.destroy();
  };
}

/** Swipe down on a sheet: it follows the finger, and closes past a third of its height (160px at most) or on a quick flick. */
export function swipeToClose(panel, close) {
  let start = null, dy = 0, speed = 0, last = null, timer;
  const still = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const move = (y, animated) => {
    panel.style.transition = animated && !still() ? "transform .15s ease-out" : "none";
    panel.style.transform = y ? `translateY(${y}px)` : "";
  };
  const onStart = (e) => {
    start = null; dy = 0; speed = 0;
    if (e.touches.length !== 1 || e.target.closest("input,textarea,select,[contenteditable]")) return;
    // content scrolled down: the finger scrolls it back up first
    for (let n = e.target; n; n = n === panel ? null : n.parentElement) if (n.scrollTop > 0) return;
    const t = e.touches[0];
    start = { x: t.clientX, y: t.clientY, on: false };
    last = { y: t.clientY, at: e.timeStamp };
  };
  const onMove = (e) => {
    if (!start) return;
    const t = e.touches[0], down = t.clientY - start.y, side = Math.abs(t.clientX - start.x);
    if (!start.on) {
      if (Math.max(Math.abs(down), side) < 4) return;
      if (down <= side || e.touches.length !== 1) { start = null; return; }  // scroll up, sideways or pinch: not ours
      start.on = true;
    }
    if (e.cancelable) e.preventDefault();
    if (e.timeStamp > last.at) speed = (t.clientY - last.y) / (e.timeStamp - last.at);
    last = { y: t.clientY, at: e.timeStamp };
    dy = Math.max(0, down);
    move(dy, false);
  };
  const onEnd = (e) => {
    if (!start || !start.on) { start = null; return; }
    start = null;
    if (e.timeStamp - last.at > 100) speed = 0;  // the finger stopped before leaving
    const far = dy > Math.min(160, panel.offsetHeight / 3), flick = speed > 0.5 && dy > 24;
    if (e.type === "touchcancel" || !(far || flick)) { move(0, true); return; }
    move(panel.offsetHeight, true);
    timer = setTimeout(() => {
      close();
      timer = setTimeout(() => move(0, true), 50);  // the app kept it open: back in place
    }, still() ? 0 : 150);
  };
  panel.addEventListener("touchstart", onStart, { passive: true });
  panel.addEventListener("touchmove", onMove, { passive: false });
  panel.addEventListener("touchend", onEnd);
  panel.addEventListener("touchcancel", onEnd);
  return () => {
    clearTimeout(timer);
    panel.removeEventListener("touchstart", onStart);
    panel.removeEventListener("touchmove", onMove);
    panel.removeEventListener("touchend", onEnd);
    panel.removeEventListener("touchcancel", onEnd);
  };
}
