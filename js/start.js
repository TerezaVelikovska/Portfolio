import { setupCredits } from './credits.js';

// The labels and dividers are the original SVG. Each row is a native button.
export function setupStartMenu(manager, stopDesktop) {
  const start = document.querySelector('.start-mark');
  const menu = document.getElementById('start-menu');
  const rows = [...menu.querySelectorAll('button')];
  const credits = document.getElementById('credits');

  setupCredits(credits);

  function show(open, index) {
    menu.hidden = !open;
    start.setAttribute('aria-expanded', String(open));
    if (open && index !== undefined) rows[index].focus({ preventScroll: true });
  }
  function dismiss(e) {
    if (!menu.hidden && !menu.contains(e.target) && !start.contains(e.target)) show(false);
  }
  start.addEventListener('click', (e) => show(menu.hidden, e.detail === 0 ? 0 : undefined));
  start.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      show(true, e.key === 'ArrowUp' ? rows.length - 1 : 0);
    }
  });
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', (e) => {
    if (menu.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      show(false);
      start.focus();
      return;
    }
    const index = rows.indexOf(document.activeElement);
    const next = {
      ArrowDown: (index + 1) % rows.length,
      ArrowUp: (index + rows.length - 1) % rows.length,
      Home: 0,
      End: rows.length - 1,
    }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      rows[next].focus();
    }
  });
  // A tap on an SVG-backed row must not depend on a second, emulated
  // mouse click. Cancel that click only for a tap released on the same row.
  menu.addEventListener(
    'touchend',
    (event) => {
      if (!event.cancelable || event.touches.length || event.changedTouches.length !== 1) return;
      const touch = event.changedTouches[0];
      const row = event.target.closest('[data-command]');
      if (!row || !row.contains(document.elementFromPoint(touch.clientX, touch.clientY))) return;
      event.preventDefault();
      row.click();
    },
    { passive: false }
  );

  menu.addEventListener('click', (e) => {
    const command = e.target.closest('[data-command]')?.dataset.command;
    if (!command || menu.hidden) return;
    show(false);
    if (command === 'credits') {
      manager.open(credits);
      credits.querySelector('.titlebar').focus({ preventScroll: true });
    } else {
      stopDesktop(command === 'restart');
    }
  });
  window.addEventListener('desktop-leave', () => show(false));
}
