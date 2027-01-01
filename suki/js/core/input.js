// One-thumb touch on the 3D view. A phase sets one handler at a time; clear() removes it.
let h = null, id = null, two = null, gap = 0, box = { left: 0, top: 0 };
const far = {}; // where each of two fingers is, for pinching
const pt = e => ({ x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now() });
export const input = {
  init(el) {
    el.addEventListener('pointerdown', e => { if (id !== null) { if (two === null && h?.pinch) { two = e.pointerId; try { el.setPointerCapture(two); } catch {} far[two] = pt(e); gap = 0; h.pinch(0); } return; } id = e.pointerId; box = el.getBoundingClientRect(); try { el.setPointerCapture(id); } catch {} far[id] = pt(e); h?.down?.(pt(e)); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id || e.pointerId === two) far[e.pointerId] = pt(e); if (two !== null) { const a = far[id], b = far[two]; if (a && b) { const g = Math.hypot(a.x - b.x, a.y - b.y); if (gap && g > 20 && gap > 20) h?.pinch?.(g / gap, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); gap = g; } return; } if (e.pointerId === id) h?.move?.(pt(e)); });
    el.addEventListener('wheel', e => { if (h?.pinch) { e.preventDefault(); box = el.getBoundingClientRect(); h.pinch(Math.exp(-e.deltaY * .0012), pt(e), 1); } }, { passive: false });
    const up = e => { if (e.pointerId === two) { two = null; h?.pinch?.(0); return; } if (e.pointerId !== id) return; id = null; if (two !== null) { id = two; two = null; h?.pinch?.(0); return; } h?.up?.(pt(e)); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
    for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, e => e.preventDefault(), { passive: false }); document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); // or an iPhone zooms the whole page as well
  },
  set(o) { h = o; }, clear() { h = null; }, busy: () => !!h, down: () => id !== null,
};
