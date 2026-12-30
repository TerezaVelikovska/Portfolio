import { paperHeight, paperWidth, rightExtent, roomCamera } from './room-camera.js';
import { clamp, mix, reducedMotion as reduced, smoothstep as smooth } from './motion.js';
import { createPaperSketch } from './paper.js';
import { createRoomProps } from './room-props.js';
import { createRoomDisplay } from './room-display.js';

// The glass and the HTML desktop use the same camera as the Blender meshes.
// Keeping a single DOM tree preserves video, dragged icons, windows and focus.
export function setupRoom({ prepareDesktop, startDesktop, screenElement }) {
  const body = document.body;
  const canvas = document.querySelector('.scene');
  const poster = document.querySelector('.still');
  let lampPoster;
  const paper = document.querySelector('.paper');
  const note = document.querySelector('#about');
  const letter = document.querySelector('#letter');
  const enter = document.querySelector('.monitor');
  const intro = document.querySelector('.room-intro');
  const exit = document.querySelector('.leave');
  const surface = document.querySelector('.projection');
  const bloom = document.querySelector('.bloom');
  const props = createRoomProps(wake, reduced);
  const sketch = createPaperSketch(paper, letter, wake);
  paper.style.width = paperWidth * 1000 + 'px';
  paper.style.height = paperHeight * 1000 + 'px';
  let inspecting = false;
  let width, height, paperFit, render, lastTime, frame, lastFocus;
  let panX = 0,
    panY = 0,
    x = 0,
    y = 0,
    progress = 0,
    target = 0;

  function paint() {
    if (!width || !height) return;
    const zoom = smooth(progress);
    if (zoom === 1 && !inspecting) {
      if (body.dataset.view === 'moving') settle();
      return;
    }
    const camera = roomCamera({
      width,
      height,
      paperFit,
      inspecting,
      x,
      y,
      zoom,
      realtime: Boolean(render),
    });
    const lit = body.classList.contains('ready');
    const w = width,
      h = height;
    function present() {
      if (w !== width || h !== height || body.dataset.view === 'desktop') return false;
      if (!camera.still && !body.classList.contains('rendering')) body.classList.add('rendering');
      project(camera, zoom, lit);
      if (zoom === target && progress === target && body.dataset.view === 'moving') settle();
      return true;
    }
    if (render) {
      camera.paperHover =
        body.dataset.view === 'room' && paper.matches(':hover, :focus-visible, :active');
      render(camera, +lit, width, height, props, present);
    } else present();
  }

  // Commit the hit areas and projected desktop together with their exact frame.
  function project(camera, zoom, lit) {
    const still = Boolean(camera.still);
    if (still) {
      Object.assign(poster.style, camera.still);
      if (lampPoster) lampPoster.style.opacity = props.lamp;
    }
    if (!zoom || still) props.place(camera.place, still);
    if (!zoom || (inspecting && still)) {
      paper.style.transform = camera.transform(paperWidth * 1000, paperHeight * 1000, 0, camera.sheet);
    }
    // Hide the projected desktop before the glass crosses the near plane.
    const behind = inspecting && zoom > 0.57;
    surface.hidden = bloom.hidden = behind;
    if (behind) return;
    const box = camera.transform(347, 227, 0);
    enter.style.transform = box;
    if (body.classList.contains('intro-active')) {
      intro.style.setProperty('--monitor-top', camera.monitorTop + 'px');
    }
    bloom.style.transform = box;
    bloom.style.opacity = lit ? 1 - smooth((zoom - 0.5) * 2) : 0;
    const fit = inspecting ? 0 : smooth((zoom - 0.93) / 0.07);
    // Let the same desktop reflow to the physical glass before projecting it.
    // Narrowing the image itself would leave side bars on portrait phones.
    const layout = inspecting ? 0 : smooth((zoom - 0.55) / 0.4);
    const projectedWidth = mix(camera.glassWidth, width, layout);
    surface.style.setProperty('--glass-width', projectedWidth + 'px');
    surface.style.transform = camera.transform(projectedWidth, height, fit);
  }

  function settle() {
    if (target && inspecting) {
      body.dataset.view = 'paper';
      letter.scrollTop = 0;
      if (keyboard) note.querySelector('button').focus({ preventScroll: true });
    } else if (target) {
      body.dataset.view = 'desktop';
      surface.inert = false;
      window.dispatchEvent(new Event('desktop-enter'));
      startDesktop().then(() => {
        if (body.dataset.view !== 'desktop') return;
        if (lastFocus?.isConnected && !lastFocus.closest('[hidden]'))
          lastFocus.focus({ preventScroll: true });
        else screenElement.focus({ preventScroll: true });
      });
    } else {
      body.dataset.view = 'room';
      enter.inert = paper.inert = false;
      body.classList.remove('inspecting');
      if (keyboard) (inspecting ? paper : enter).focus({ preventScroll: true });
      inspecting = false;
    }
  }

  function tick(time) {
    frame = 0;
    // Keep the pan and zoom close to real time on slower WebGL implementations.
    const dt = Math.min(250, Math.max(0, time - lastTime));
    lastTime = time;
    const step = reduced.matches ? 1 : 1 - Math.exp(-dt / 145);
    const ease = (a, b) => (Math.abs(a - b) < 0.001 ? b : mix(a, b, step));
    x = ease(x, panX);
    y = ease(y, panY);
    progress = reduced.matches ? target : clamp(progress + (target ? dt / 985 : -dt / 860));
    const animating = props.update(time, !progress && !target);
    paint();
    if (progress !== target || x !== panX || y !== panY || animating)
      frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // The guide never intercepts the first action or comes back on leaving the desktop.
  function dismissIntro() {
    body.classList.remove('intro-active');
    body.removeEventListener('click', firstClick, true);
  }
  function firstClick(event) {
    if (!event.target.closest('.language-switch')) dismissIntro();
  }
  body.addEventListener('click', firstClick, true);

  let keyboard = false;
  function travel(to, byKey) {
    if (to === target) return;
    if (!to && surface.contains(document.activeElement)) lastFocus = document.activeElement;
    if (to) {
      keyboard = byKey;
      (inspecting ? paper : enter).setAttribute('data-visited', '');
    } else if (!inspecting) {
      window.dispatchEvent(new Event('desktop-leave'));
      enter.toggleAttribute('data-resting', true);
    }
    panX = panY = 0;
    target = to;
    body.dataset.view = 'moving';
    enter.inert = paper.inert = surface.inert = true;
    wake();
  }
  // Redraw the mesh outline even if the camera is stationary.
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    paper.addEventListener(event, wake);
  }
  paper.addEventListener('click', (e) => {
    inspecting = true;
    body.classList.add('inspecting');
    travel(1, e.detail === 0);
  });
  note.addEventListener('click', () => travel(0));
  // Start loading the desktop on intent. A keyboard click may arrive without a pointer event.
  for (const type of ['pointerenter', 'focus', 'pointerdown']) {
    enter.addEventListener(type, prepareDesktop, { once: true });
  }
  enter.addEventListener('click', (e) => {
    prepareDesktop();
    travel(1, e.detail === 0);
  });
  exit.addEventListener('click', () => travel(0));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && body.classList.contains('intro-active')) dismissIntro();
    if (e.key === 'Escape' && !e.defaultPrevented && target && !body.hasAttribute('data-switching')) {
      e.preventDefault();
      travel(0);
    }
  });
  window.addEventListener('desktop-off', () => {
    lastFocus = null;
    travel(0);
  });
  const edge = (n) => Math.sign(n) * smooth((Math.abs(n) - 0.48) / 0.52);
  window.addEventListener(
    'pointermove',
    (e) => {
      if (body.dataset.view !== 'room' || e.pointerType === 'touch') return;
      enter.removeAttribute('data-resting');
      if ([enter, paper].includes(document.activeElement)) document.activeElement.blur();
      if (reduced.matches || body.classList.contains('intro-active')) return;
      panX = edge((2 * e.clientX) / width - 1);
      panY = edge((2 * e.clientY) / height - 1);
      if (x !== panX || y !== panY) wake();
    },
    { passive: true }
  );
  function reset() {
    drag = null;
    if (panX || panY || x || y) {
      panX = panY = 0;
      wake();
    }
  }
  let drag;
  body.addEventListener('pointerdown', (e) => {
    if (
      e.pointerType !== 'touch' ||
      !e.isPrimary ||
      body.dataset.view !== 'room' ||
      width >= 2 * rightExtent * height ||
      e.target.closest('.monitor, .paper, .language-switch, a')
    )
      return;
    drag = { id: e.pointerId, start: e.clientX, offset: panX, moved: false };
  });
  body.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id) return;
    if (!drag.moved) {
      if (Math.abs(drag.start - e.clientX) < 8) return;
      drag.moved = true;
      dismissIntro();
      body.setPointerCapture(e.pointerId);
    }
    const dx = (drag.start - e.clientX) / (0.32 * width);
    panX = clamp(drag.offset + dx, -1, 1);
    wake();
  });
  // A native fling after a room pan can consume the next tap on the switch.
  body.addEventListener(
    'touchmove',
    (e) => {
      if (drag?.moved && e.touches.length === 1 && e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, (e) => {
      if (e.pointerId === drag?.id) drag = null;
    });
  }
  document.documentElement.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'touch') reset();
  });
  window.addEventListener('blur', reset);
  reduced.addEventListener('change', reset);
  function resize() {
    const w = body.clientWidth,
      h = body.clientHeight;
    if (!w || !h || (width === w && height === h)) return;
    if (width !== w) {
      drag = null;
      x = panX = 0;
    }
    width = w;
    height = h;
    // On short landscape displays, frame the writing instead of shrinking the whole sheet.
    const closeUp = height < 510 && width > height;
    const availableWidth = Math.min(0.94 * width, Math.max(312, 0.88 * width));
    paperFit = closeUp
      ? Math.min(0.83 * width, 1.46 * height) / paperWidth
      : Math.min(availableWidth / paperWidth, (0.84 * height) / paperHeight);
    note.style.setProperty('--sheet-width', paperFit * paperWidth + 'px');
    note.style.setProperty('--sheet-height', Math.min(height, paperFit * paperHeight) + 'px');
    paint();
    body.classList.add('placed');
  }
  // The initial mobile address bar can settle after window.resize. Observe the
  // actual box shared by the canvas, projected desktop and touch targets.
  new ResizeObserver(resize).observe(body);
  resize();

  // Only browsers without the real-time renderer need the second exposure.
  function usePoster(error) {
    if (error) console.warn('Using the rendered room:', error);
    render = null;
    body.classList.remove('rendering');
    if (!lampPoster) {
      lampPoster = new Image();
      lampPoster.alt = '';
      lampPoster.src = './assets/room/desk-lit.webp';
      poster.append(lampPoster);
    }
    paint();
  }
  async function load() {
    try {
      render = await createRoomDisplay(canvas, sketch, usePoster);
      paint();
    } catch (error) {
      usePoster(error);
    }
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    usePoster();
  });
  canvas.addEventListener('webglcontextrestored', load);
  // Allow the poster and controls to paint before starting the WebGL driver.
  requestAnimationFrame(() => requestAnimationFrame(load));
}
