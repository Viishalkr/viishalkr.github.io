// Lets a section that moves with up and down scrolling also be moved left and
// right: a finger, a dragged mouse or a sideways trackpad swipe drives the same
// scroll position, and never leaves the section it started in.
//
// source  what is touched          section  the tall element it scrolls through
// lenis   () => the page's Lenis, or null
// pace    () => pixels scrolled for each pixel dragged
// on      () => false when the section is not pinned
// The page's Lenis, set by SmoothScroll.
export const page = { lenis: null };

const wide = () => innerWidth > 760;
export function sideways(source, { section = source, lenis = () => null, pace = () => (wide() ? 1.1 : 2.2), swipe = () => 1, on = () => true } = {}) {
  let held = null, moved = false, raf = 0, goal = 0;
  const inside = (y, from) => {
    const r = section.getBoundingClientRect(), top = r.top + scrollY, end = top + Math.max(0, r.height - innerHeight);
    return Math.min(Math.max(end, from), Math.max(Math.min(top, from), y));
  };
  const jump = () => { raf = 0; const l = lenis(); if (l) l.scrollTo(goal, { immediate: true }); else scrollTo({ top: goal, behavior: "instant" }); };
  const glide = (y) => { const l = lenis(); if (l) l.scrollTo(y, { lerp: 0.085, programmatic: false }); else scrollTo({ top: y, behavior: "instant" }); };

  const wheel = (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !on()) return;
    e.preventDefault();
    e.lenisStopPropagation = true;
    const l = lenis(), from = l && l.isScrolling === "smooth" ? l.targetScroll : scrollY;
    glide(inside(from + e.deltaX * (e.deltaMode ? 30 : 1) * swipe(), scrollY));
  };
  const down = (e) => {
    moved = false;
    if (e.button || !e.isPrimary || !on() || e.target.closest("input,textarea,select,dialog")) return;
    held = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, v: 0 };
  };
  const move = (e) => {
    if (!held || e.pointerId !== held.id) return;
    if (!moved) {
      const dx = Math.abs(e.clientX - held.x0), dy = Math.abs(e.clientY - held.y0);
      if (dx < 7 || dx < dy) return;
      moved = true; held.x = e.clientX; held.t = e.timeStamp; goal = scrollY;
      source.setPointerCapture(e.pointerId);
      source.classList.add("pulled");
      return;
    }
    const d = held.x - e.clientX, ms = Math.max(4, e.timeStamp - held.t);
    held.v += (d / ms - held.v) * 0.4; held.x = e.clientX; held.t = e.timeStamp;
    goal = inside(goal + d * pace(), scrollY);
    raf ||= requestAnimationFrame(jump);
  };
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    const { v, t } = held; held = null;
    source.classList.remove("pulled");
    if (!moved || e.type === "pointercancel" || e.timeStamp - t > 90 || Math.abs(v) < 0.08) return;
    // after the browser's own touchend, which would stop the glide
    setTimeout(() => { if (!held) glide(inside(goal + v * pace() * 260, scrollY)); }, 20);
  };
  // letting go over a card must not open it
  const click = (e) => { if (moved && e.detail) { moved = false; e.preventDefault(); e.stopPropagation(); } };
  const still = (e) => e.preventDefault();
  const all = [["wheel", wheel, { passive: false }], ["pointerdown", down], ["pointermove", move, { passive: true }], ["pointerup", drop], ["pointercancel", drop], ["click", click, true], ["dragstart", still]];
  for (const [n, f, o] of all) source.addEventListener(n, f, o);
  source.classList.add("sideways");
  return () => { cancelAnimationFrame(raf); source.classList.remove("sideways", "pulled"); for (const [n, f, o] of all) source.removeEventListener(n, f, o); };
}

// The same three gestures as plain sideways movement, for things that turn or
// slide by themselves: push(pixels) is called while they are moved.
export function sweep(el, push, end = () => {}) {
  let held = null, moved = false;
  const wheel = (e) => { if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); e.lenisStopPropagation = true; push(-e.deltaX * (e.deltaMode ? 30 : 1), "wheel"); };
  const down = (e) => { moved = false; if (!e.button && e.isPrimary) held = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX }; };
  const move = (e) => {
    if (!held || e.pointerId !== held.id) return;
    if (!moved) {
      const dx = Math.abs(e.clientX - held.x0);
      if (dx < 7 || dx < Math.abs(e.clientY - held.y0)) return;
      moved = true; el.setPointerCapture(e.pointerId); el.classList.add("pulled"); held.x = e.clientX;
      return;
    }
    push(e.clientX - held.x, "drag"); held.x = e.clientX;
  };
  const drop = (e) => { if (!held || e.pointerId !== held.id) return; held = null; el.classList.remove("pulled"); if (moved) end(); };
  const click = (e) => { if (moved && e.detail) { moved = false; e.preventDefault(); e.stopPropagation(); } };
  const still = (e) => e.preventDefault();
  const all = [["wheel", wheel, { passive: false }], ["pointerdown", down], ["pointermove", move, { passive: true }], ["pointerup", drop], ["pointercancel", drop], ["click", click, true], ["dragstart", still]];
  for (const [n, f, o] of all) el.addEventListener(n, f, o);
  el.classList.add("sideways");
  return () => { el.classList.remove("sideways", "pulled"); for (const [n, f, o] of all) el.removeEventListener(n, f, o); };
}
