// Suki is always played sideways. A browser cannot lock the direction of an iPhone, so when a phone or tablet is held
// upright the whole page is drawn turned by a quarter. It also works with rotation lock on: the player just turns the phone.
// Everything else can keep working as if the screen were wide: innerWidth, innerHeight, clientX, clientY,
// getBoundingClientRect and the size questions in the CSS all answer for the turned page. This file must be imported first.
const get = (o, k) => Object.getOwnPropertyDescriptor(o, k)?.get, root = document.documentElement;
const rw = get(window, 'innerWidth'), rh = get(window, 'innerHeight'), cx = get(MouseEvent.prototype, 'clientX'), cy = get(MouseEvent.prototype, 'clientY'), box = Element.prototype.getBoundingClientRect;
export let turned = false; let rules = null;
const realW = () => rw.call(window);
// Opened from the home screen, an iPhone starts the page under the status bar but leaves that bar's height out of innerHeight,
// which left an empty strip at the end of the screen. The missing part is never more than the bar, so only that much is added
const alone = () => navigator.standalone === true || !!matchMedia?.('(display-mode: standalone), (display-mode: fullscreen)').matches;
const realH = () => { const h = rh.call(window), w = realW(); if (h <= w || !alone()) return h; const s = Math.max(screen.width, screen.height), gap = s - h; return gap > 0 && gap <= 70 && Math.abs(Math.min(screen.width, screen.height) - w) < 2 ? s : h; };
// Every @media rule with a size in it, with its own words kept
function sizes() {
  const out = [], walk = l => { for (const r of l) { if (r.media && r.cssRules && /width|height|aspect|orientation/.test(r.media.mediaText)) out.push({ r, text: r.media.mediaText }); if (r.cssRules) walk(r.cssRules); } };
  for (const s of document.styleSheets) walk(s.cssRules); return out;
}
const num = v => { const [a, b = 1] = v.split('/').map(parseFloat); return a / b; };
// Does one condition fit a screen of w by h? Conditions that are not about size are left as they are
export function fits(text, w, h) {
  let ok = true; const rest = text.split(/\s+and\s+/).filter(c => {
    const m = c.match(/\(\s*(min|max)-(width|height|aspect-ratio)\s*:\s*([^)]+)\)/), o = c.match(/\(\s*orientation\s*:\s*(\w+)/); if (!m && !o) return true;
    if (o) ok &&= (w > h) === (o[1] === 'landscape'); else { const have = m[2] === 'width' ? w : m[2] === 'height' ? h : w / h, v = num(m[3]); ok &&= m[1] === 'min' ? have >= v : have <= v; } return false;
  }); return ok ? rest.join(' and ') || 'all' : 'not all';
}
function turn() {
  const w = realW(), h = realH(), on = !!rules && h > w, s = document.body.style; turned = on; root.classList.toggle('turned', on);
  for (const { r, text } of rules || []) { const t = on ? fits(text, h, w) : text; if (r.media.mediaText !== t) r.media.mediaText = t; }
  if (on) { s.width = h + 'px'; s.height = w + 'px'; s.transform = `translateX(${w}px) rotate(90deg)`; root.style.setProperty('--vw', h / 100 + 'px'); root.style.setProperty('--vh', w / 100 + 'px'); }
  else { s.width = s.height = s.transform = ''; root.style.removeProperty('--vw'); root.style.removeProperty('--vh'); }
}
if (navigator.maxTouchPoints > 0 && rw && rh && cx && cy) { // a computer keeps its window as it is
  try { rules = sizes(); } catch { rules = null; } // if the styles cannot be read, the upright layout stays
  if (rules) {
    const def = (o, k, f) => Object.defineProperty(o, k, { configurable: true, enumerable: true, get: f });
    def(window, 'innerWidth', () => turned ? realH() : realW()); def(window, 'innerHeight', () => turned ? realW() : realH());
    def(MouseEvent.prototype, 'clientX', function () { return turned ? cy.call(this) : cx.call(this); }); def(MouseEvent.prototype, 'clientY', function () { return turned ? realW() - cx.call(this) : cy.call(this); });
    Element.prototype.getBoundingClientRect = function () { const b = box.call(this); return turned ? new DOMRect(b.top, realW() - b.right, b.height, b.width) : b; };
    addEventListener('resize', turn); turn();
  }
}
