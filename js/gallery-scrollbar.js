import { clamp } from './motion.js';

// The actual scrollTop is the single source of truth for both the grid and the reader.
export function installScrollbar(win) {
  const sheet = win.querySelector('.gallery-sheet');
  const content = sheet.querySelector('.window-body');
  const rail = document.getElementById('gallery-scrollbar').content.firstElementChild.cloneNode(true);
  sheet.append(rail);
  const track = rail.querySelector('.scroll-track');
  const thumb = track.firstElementChild;
  const [up, down] = rail.querySelectorAll('button');
  let viewport = content;
  let limit = 0,
    travel = 0,
    drag,
    timer;

  function sync() {
    const ratio = limit ? clamp(viewport.scrollTop / limit) : 0;
    thumb.style.transform = 'translateY(' + ratio * travel + 'px)';
    track.setAttribute('aria-valuenow', Math.round(100 * ratio));
    up.disabled = ratio <= 0;
    down.disabled = ratio >= 1;
  }

  function measure() {
    const height = track.clientHeight;
    limit = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    const size = Math.min(
      height,
      Math.max(36, (height * viewport.clientHeight) / (viewport.scrollHeight || 1))
    );
    travel = limit ? height - size : 0;
    thumb.style.height = limit ? size + 'px' : '';
    track.tabIndex = limit ? 0 : -1;
    track.setAttribute('aria-disabled', String(!limit));
    sync();
  }

  const observer = new ResizeObserver(measure);
  function follow(target) {
    cancel();
    viewport.removeEventListener('scroll', sync);
    observer.disconnect();
    viewport = target;
    if (win.hidden) return;
    viewport.addEventListener('scroll', sync);
    track.setAttribute('aria-controls', viewport.id);
    observer.observe(track);
    observer.observe(viewport);
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
    measure();
  }

  function cancel() {
    drag = null;
    clearTimeout(timer);
  }
  rail.addEventListener('pointerdown', (event) => {
    if (!limit || !event.isPrimary || event.button !== 0) return;
    const button = event.target.closest('button');
    if (button?.disabled) return;
    event.preventDefault();
    const handle = button || track;
    handle.setPointerCapture(event.pointerId);
    viewport.focus({ preventScroll: true });
    if (button) {
      const step = button === up ? -54 : 54;
      const repeat = () => {
        if (button.disabled) return;
        viewport.scrollTop += step;
        timer = setTimeout(repeat, 58);
      };
      viewport.scrollTop += step;
      timer = setTimeout(repeat, 350);
    } else if (thumb.contains(event.target)) {
      drag = { id: event.pointerId, y: event.clientY, top: viewport.scrollTop };
    } else {
      viewport.scrollTop +=
        viewport.clientHeight * (event.clientY < thumb.getBoundingClientRect().top ? -0.9 : 0.9);
    }
  });
  track.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId || !travel) return;
    viewport.scrollTop = drag.top + ((event.clientY - drag.y) * limit) / travel;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    rail.addEventListener(type, cancel);
  window.addEventListener('blur', cancel);
  window.addEventListener('desktop-leave', cancel);
  win.addEventListener('windowclose', () => follow(content));
  rail.addEventListener('click', (event) => {
    // Keyboard and assistive activation have no preceding pointerdown.
    if (event.detail === 0 && event.target.closest('button')) {
      viewport.scrollTop += event.target.closest('button') === up ? -54 : 54;
    }
  });
  rail.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || !limit) return;
      event.preventDefault();
      viewport.scrollTop += event.deltaY * [1, 18, viewport.clientHeight][event.deltaMode];
    },
    { passive: false }
  );
  document.addEventListener('keydown', (event) => {
    // Reaching an end disables its arrow, which can return focus to the body.
    if (
      !limit ||
      !win.hasAttribute('data-active') ||
      document.body.dataset.view !== 'desktop' ||
      event.defaultPrevented ||
      event.target.closest('select, input, textarea, .phone') ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const step = {
      ArrowUp: -54,
      ArrowDown: 54,
      PageUp: -viewport.clientHeight * 0.9,
      PageDown: viewport.clientHeight * 0.9,
      Home: -limit,
      End: limit,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    viewport.scrollTop += step;
  });
  // A fresh window starts at the top. Back from a project keeps the selected row.
  win.addEventListener('windowopen', () => {
    content.scrollTop = 0;
    follow(content);
  });
  return follow;
}
