import { clamp } from './motion.js';

// Keep the default grid intact. Only the button moves, independently of its artwork.
export function enableIconDrag(panel) {
  const desktop = panel.parentElement;
  const speaker = desktop.querySelector('.sound-toggle');
  const leave = document.querySelector('.leave');
  const positions = new Map();
  const box = (el) => el.getBoundingClientRect();
  let drag, suppressClick;

  function move(button, origin, x, y) {
    button.style.translate = x - origin.x + 'px ' + (y - origin.y) + 'px';
  }

  // Only test the requested point and nearby edges when dropping or resizing.
  // The closest free position must touch an obstacle on each displaced axis.
  function place(button, desk, x, y) {
    button.style.translate = '';
    const origin = box(button);
    const { width, height } = origin;
    const occupied = [speaker, leave, ...panel.children].filter((el) => el !== button).map(box);
    const xs = [x],
      ys = [y];
    for (const b of occupied) {
      xs.push(b.left - width, b.right);
      ys.push(b.top - height, b.bottom);
    }
    let best,
      distance = Infinity;
    for (const left of xs)
      for (const top of ys) {
        const d = (left - x) ** 2 + (top - y) ** 2;
        if (
          d >= distance ||
          left < desk.left ||
          top < desk.top ||
          left + width > desk.right ||
          top + height > desk.bottom
        )
          continue;
        if (
          occupied.some(
            (b) => left < b.right && left + width > b.left && top < b.bottom && top + height > b.top
          )
        )
          continue;
        best = { left, top };
        distance = d;
      }
    if (!best) return;
    move(button, origin, best.left, best.top);
    positions.set(button, {
      x: (best.left - desk.left) / Math.max(1, desk.width - width),
      y: (best.top - desk.top) / Math.max(1, desk.height - height),
    });
  }

  panel.addEventListener('pointerdown', (e) => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    const button = e.target.closest('.shortcut');
    if (!button) return;
    suppressClick = null;
    const start = box(button);
    const previous = button.style.translate;
    button.style.translate = '';
    const origin = box(button);
    button.style.translate = previous;
    button.setPointerCapture(e.pointerId);
    drag = {
      button,
      origin,
      previous,
      start,
      desk: box(desktop),
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      threshold: e.pointerType === 'mouse' ? 5 : 9,
    };
  });
  panel.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id || !(e.buttons & 1)) return;
    const { button, origin, start, desk } = drag;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moving) {
      if (Math.hypot(dx, dy) < drag.threshold) return;
      drag.moving = true;
      button.toggleAttribute('data-dragging', true);
    }
    move(
      button,
      origin,
      clamp(start.x + dx, desk.left, desk.right - start.width),
      clamp(start.y + dy, desk.top, desk.bottom - start.height)
    );
  });
  // Don't let a fast swipe consume the next tap as a request to stop scrolling.
  panel.addEventListener(
    'touchmove',
    (e) => {
      if (drag?.moving && e.cancelable) e.preventDefault();
    },
    { passive: false }
  );

  function finish(drop) {
    if (!drag) return;
    const { button, id, moving, previous, desk } = drag;
    drag = null;
    if (moving) {
      button.removeAttribute('data-dragging');
      suppressClick = button;
      const { x, y } = box(button);
      button.style.translate = previous;
      if (drop) place(button, desk, x, y);
    }
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    panel.addEventListener(type, (e) => {
      if (e.pointerId === drag?.id) finish(type === 'pointerup');
    });
  }
  panel.addEventListener(
    'click',
    (e) => {
      if (e.detail && e.target === suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = null;
      }
    },
    true
  );
  window.addEventListener('blur', () => finish(false));
  window.addEventListener('desktop-leave', () => finish(false));
  window.addEventListener('desktop-reset', () => {
    finish(false);
    positions.clear();
    for (const button of panel.children) button.style.translate = '';
  });
  let needsLayout = false;
  function layout() {
    finish(false);
    if (!positions.size) return;
    // Wait until the desktop is flat again to measure drag coordinates.
    needsLayout = document.body.dataset.view !== 'desktop';
    if (needsLayout) return;
    const desk = box(desktop);
    for (const button of positions.keys()) button.style.translate = '';
    for (const [button, pos] of positions) {
      const { width, height } = box(button);
      place(
        button,
        desk,
        desk.x + pos.x * (desk.width - width),
        desk.y + pos.y * (desk.height - height)
      );
    }
  }
  window.addEventListener('desktop-enter', () => {
    if (needsLayout) layout();
  });
  new ResizeObserver(layout).observe(panel);
}
