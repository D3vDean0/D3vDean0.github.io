// Touch on the 3D view. A screen sets one handler at a time; clear() removes it.
// One finger moves the view, two fingers pinch. An iPhone sometimes never says that a finger was lifted, for example when the screen
// changes under it or the player leaves the app. Such a lost finger once turned every next finger into a pinch, so the real
// touches on the glass are compared with what is remembered here each time a finger comes or goes.
let h = null, id = null, two = null, rest = null, gap = 0, mute = null, el = null, box = { left: 0, top: 0 };
const far = {}; // where each finger is, and when it last moved
const STILL = 700, AWAY = 12; // a finger that lies still this long (ms) is a hand holding the phone, until it moves this far (px)
const pt = e => ({ x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now() });
const hold = n => { try { el.setPointerCapture(n); } catch {} };
const alone = () => { two = null; gap = 0; h?.pinch?.(0); };
// Forget a finger without a tap
function drop(n) { if (n === null) return; delete far[n]; if (n === rest) rest = null; else if (n === two) alone(); else if (n === id) { id = null; if (two !== null) { id = two; alone(); } else h?.pinch?.(0); } if (mute === n) mute = null; }
const all = () => [rest, id, two].filter(n => n !== null), none = () => { for (const n of all()) drop(n); };
// The fingers that are really on the view. Each remembered finger must have one close by; the ones that came first go first
function check(e) {
  const real = [...e.touches].filter(t => t.target === el).map(pt); let over = all().length - real.length; if (over <= 0) return; if (!real.length) return none();
  const l = all().map(n => [n, far[n] ? Math.min(...real.map(r => Math.hypot(r.x - far[n].x, r.y - far[n].y))) : 1e9]).sort((a, b) => b[1] - a[1]); for (const [n] of l) if (over-- > 0) drop(n);
}
export const input = {
  init(cv) {
    el = cv;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && e.isPrimary) none(); // the first finger on the glass: nothing older can still be there
      const now = performance.now();
      if (id !== null && two === null && rest === null && now - far[id].t > STILL) { rest = id; id = null; }
      if (id !== null) { if (two === null && h?.pinch) { two = e.pointerId; hold(two); far[two] = pt(e); gap = 0; h.pinch(0); } return; }
      id = e.pointerId; mute = null; box = el.getBoundingClientRect(); hold(id); far[id] = pt(e); h?.down?.(pt(e));
    });
    el.addEventListener('pointermove', e => {
      const n = e.pointerId, p = pt(e);
      if (n === rest) { if (Math.hypot(p.x - far[n].x, p.y - far[n].y) < AWAY) return; rest = null; far[n] = p; if (id === null) { id = n; h?.down?.(p); mute = n; } else if (two === null && h?.pinch) { two = n; gap = 0; h.pinch(0); } return; }
      if (n !== id && n !== two) return; if (Math.hypot(p.x - far[n].x, p.y - far[n].y) < 1) p.t = far[n].t; far[n] = p;
      if (two !== null) { const a = far[id], b = far[two], g = Math.hypot(a.x - b.x, a.y - b.y); if (gap && g > 20 && gap > 20) h?.pinch?.(g / gap, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); gap = g; return; }
      h?.move?.(p);
    });
    el.addEventListener('wheel', e => { if (h?.pinch) { e.preventDefault(); box = el.getBoundingClientRect(); h.pinch(Math.exp(-e.deltaY * .0012), pt(e), 1); } }, { passive: false });
    el.addEventListener('pointerup', e => { const n = e.pointerId; if (n !== id || two !== null || mute === n) return drop(n === id || n === two || n === rest ? n : null); id = null; delete far[n]; h?.up?.(pt(e)); });
    el.addEventListener('pointercancel', e => { if (all().includes(e.pointerId)) drop(e.pointerId); }); el.addEventListener('contextmenu', e => e.preventDefault());
    for (const k of ['touchstart', 'touchend', 'touchcancel']) document.addEventListener(k, check, { capture: true, passive: true });
    addEventListener('blur', none); addEventListener('pagehide', none); document.addEventListener('visibilitychange', none);
    for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, e => e.preventDefault(), { passive: false }); document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); // or an iPhone zooms the whole page as well
  },
  // A finger that is already down when the screen changes may go on moving the view, but lifting it is not a tap on the new screen
  set(o) { h = o; mute = id; }, clear() { h = null; mute = id; }, busy: () => !!h, down: () => id !== null,
};
