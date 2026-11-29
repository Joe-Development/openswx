const KEY = "openswx.panel.";

function stored(key) {
  try { return JSON.parse(localStorage.getItem(KEY + key)); } catch { return null; }
}

function store(key, left, top) {
  try { localStorage.setItem(KEY + key, JSON.stringify({ left, top })); } catch {}
}

export function dragPanel(el, handle, key) {
  const place = (left, top) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = Math.max(4, Math.min(left, innerWidth - w - 4)), y = Math.max(4, Math.min(top, innerHeight - h - 4));
    el.style.position = "fixed"; el.style.left = `${x}px`; el.style.top = `${y}px`;
    return [x, y];
  };
  const saved = stored(key);
  if (saved) place(saved.left, saved.top);
  if (el._dragResize) removeEventListener("resize", el._dragResize);
  const refit = () => {
    if (el.style.position !== "fixed") return;
    const [x, y] = place(parseFloat(el.style.left) || 0, parseFloat(el.style.top) || 0);
    store(key, x, y);
  };
  el._dragResize = () => { clearTimeout(el._dragTimer); el._dragTimer = setTimeout(refit, 100); };
  addEventListener("resize", el._dragResize);
  handle.classList.add("mb-drag");
  handle.onpointerdown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const r = el.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    el.style.position = "fixed"; el.style.left = `${r.left}px`; el.style.top = `${r.top}px`;
    el.classList.add("dragging"); handle.setPointerCapture(e.pointerId);
    const move = (m) => place(r.left + m.clientX - x0, r.top + m.clientY - y0);
    const done = () => {
      el.classList.remove("dragging");
      handle.removeEventListener("pointermove", move); handle.removeEventListener("pointerup", done);
      handle.removeEventListener("pointercancel", done);
      store(key, parseFloat(el.style.left) || 0, parseFloat(el.style.top) || 0);
    };
    handle.addEventListener("pointermove", move); handle.addEventListener("pointerup", done);
    handle.addEventListener("pointercancel", done);
  };
}
