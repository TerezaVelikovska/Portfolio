import { t } from './language.js';

const root = './assets/school/pocitacova-grafika/';

// Original WebPs are 2160 px wide. The optional crop gives the focal point
// and rendered size in percentages for the mockup grids only.
const images = [
  [['Svět skrz objektiv', 'The World Through a Lens'], 3055],
  [['Budoucnost robotiky', 'The Future of Robotics'], 3055],
  [
    ['Fotografický plakát držený za horní okraj', 'Photography poster held by its top edge'],
    1440,
    [50.6667, 50.0, 240.6417, 125.523],
  ],
  [
    [
      'Fotografický plakát v rukou při pohledu ze strany',
      'Side view of the photography poster in someone’s hands',
    ],
    1440,
    [49.5556, 51.3333, 121.7203, 121.9512],
  ],
  [
    [
      'Fotografický plakát natočený před obličejem',
      'Photography poster held at an angle in front of a face',
    ],
    1440,
    [50.6667, 49.5, 116.9743, 117.1875],
  ],
  [
    ['Plakát o robotice držený za horní okraj', 'Robotics poster held by its top edge'],
    1620,
    [52.0, 52.0, 242.2774, 142.1801],
  ],
  [
    ['Dvojice plakátů na technologický workshop', 'Two posters for a technology workshop'],
    1620,
    [51.75, 52.0, 114.7447, 129.3103],
  ],
  [
    ['Plakát o robotice držený po stranách', 'Robotics poster held by its sides'],
    1620,
    [50.75, 55.6667, 126.1432, 142.1801],
  ],
  [['Aqualora – nesycená', 'Aqualora – still'], 630],
  [['Aqualora – sycená', 'Aqualora – sparkling'], 630],
  [['Aqualora – jemně sycená', 'Aqualora – lightly sparkling'], 630],
  [['Aqualora – citrónová', 'Aqualora – lemon'], 630],
  [['Aqualora – jahodová', 'Aqualora – strawberry'], 630],
  [
    ['Jahodová a citrónová voda Aqualora', 'Strawberry and lemon Aqualora water'],
    1440,
    [50.8889, 50.3333, 128.5714, 132.7434],
  ],
  [
    [
      'Sycená voda Aqualora, přední a zadní strana etikety',
      'Sparkling Aqualora water, front and back of the label',
    ],
    1440,
    [48.0, 50.6667, 130.3215, 134.5291],
  ],
  [['Nesycená voda Aqualora', 'Still Aqualora water'], 1440, [48.0, 51.5, 172.546, 117.1875]],
  [
    ['Jemně sycená voda Aqualora', 'Lightly sparkling Aqualora water'],
    1440,
    [47.1111, 51.3333, 192.3077, 131.0044],
  ],
  [['Jahodová voda Aqualora', 'Strawberry Aqualora water'], 1440, [47.5556, 50.0, 183.2248, 124.4813]],
];

function shot(number) {
  const [description, height, crop] = images[number - 1];
  const alt = t(...description);
  const src = root + String(number).padStart(2, '0') + '.webp';
  const style = crop
    ? `style="--cx:${crop[0]}%;--cy:${crop[1]}%;--cw:${crop[2]}%;--ch:${crop[3]}%"`
    : '';
  return `<button class="shot" type="button" aria-label="${t('Zvětšit', 'Enlarge')} – ${alt}" aria-haspopup="dialog">
    <img alt="${alt}" width="2160" height="${height}" data-src="${src}" ${style} draggable="false" decoding="async">
  </button>`;
}

function board(name, numbers, title, caption, tool) {
  // Only bottle and poster mockups use cropped images. Labels are shown in full.
  const mockups = numbers.every((number) => images[number - 1][2]);
  return `<section class="${name}" aria-label="${title}">
    <header><h2>${title}</h2><p>${caption} <span>${tool} · <time datetime="2023">2023</time></span></p></header>
    <div class="art-grid${mockups ? ' mockups' : ''}">${numbers.map(shot).join('')}</div>
  </section>`;
}

function addDetail(reader, shots) {
  const dialog = document.createElement('dialog');
  dialog.className = 'art-detail';
  dialog.setAttribute('aria-label', t('Zvětšená ukázka', 'Image preview'));
  dialog.innerHTML = `
    <div class="art-view"><img alt="" draggable="false"></div>
    <div class="art-bar">
      <button type="button" data-prev aria-label="${t('Předchozí obrázek', 'Previous image')}"><svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
      <output aria-live="polite"></output>
      <button type="button" data-next aria-label="${t('Další obrázek', 'Next image')}"><svg viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
      <button type="button" data-zoom aria-label="${t('Přiblížit', 'Zoom in')}" aria-pressed="false"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8"/><path class="plus" d="M10 6v8"/></svg></button>
      <button type="button" data-close aria-label="${t('Zavřít', 'Close')}" autofocus><svg viewBox="0 0 24 24"><path d="M5 5l14 14m0-14L5 19"/></svg></button>
    </div>`;
  reader.append(dialog);
  const view = dialog.querySelector('.art-view');
  const image = view.querySelector('img');
  const zoom = dialog.querySelector('[data-zoom]');
  const counter = dialog.querySelector('output');
  let current, start;

  function setZoom(on) {
    view.classList.toggle('enlarged', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.setAttribute('aria-label', on ? t('Oddálit', 'Zoom out') : t('Přiblížit', 'Zoom in'));
    view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
  }
  function show(index) {
    current = (index + shots.length) % shots.length;
    const source = shots[current].firstElementChild;
    image.alt = source.alt;
    image.width = source.getAttribute('width');
    image.height = source.getAttribute('height');
    image.src = source.dataset.src;
    counter.textContent = current + 1 + ' / ' + shots.length;
    if (!dialog.open) dialog.showModal();
    setZoom(false);
  }

  shots.forEach((button, index) => button.addEventListener('click', () => show(index)));
  dialog.querySelector('[data-prev]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  function toggle() {
    setZoom(!view.classList.contains('enlarged'));
  }
  zoom.addEventListener('click', toggle);
  image.addEventListener('click', toggle);
  dialog.addEventListener('keydown', (event) => {
    // Let the native dialog handle Escape without activating the room or reader.
    event.stopPropagation();
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  view.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true }
  );
  view.addEventListener('touchcancel', () => {
    start = null;
  });
  view.addEventListener('touchend', (event) => {
    if (!start || event.touches.length || view.classList.contains('enlarged')) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
  return dialog;
}

export function mount(pages, reader) {
  pages.classList.add('art-pages');
  pages.innerHTML = [
    board(
      'posters',
      [1, 2],
      t('Plakáty pro školní akce', 'Posters for school events'),
      t('2 160 × 3 055 px', '2,160 × 3,055 px'),
      'Adobe Photoshop'
    ),
    board(
      'photo',
      [3, 4, 5],
      t(...images[0][0]),
      t('Plakát pro školní akci', 'School event poster'),
      'Adobe Photoshop'
    ),
    board(
      'tech',
      [6, 7, 8],
      t(...images[1][0]),
      t('Plakát pro školní akci', 'School event poster'),
      'Adobe Photoshop'
    ),
    board(
      'labels',
      [9, 10, 11, 12, 13],
      t('Etikety Aqualora', 'Aqualora labels'),
      t('5 variant · 2 160 × 630 px', '5 variants · 2,160 × 630 px'),
      'Adobe Illustrator'
    ),
    board(
      'water',
      [14, 15, 16, 17, 18],
      'Aqualora',
      t('Etikety na PET lahve s vodou (1,5 l)', 'Labels for 1.5 L water bottles'),
      'Adobe Illustrator'
    ),
  ].join('');
  const dialog = addDetail(reader, pages.querySelectorAll('.shot'));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.src = target.dataset.src;
        observer.unobserve(target);
      }
    },
    { root: reader, rootMargin: '100px 0px' }
  );
  return {
    resume() {
      for (const img of pages.querySelectorAll('img:not([src])')) observer.observe(img);
    },
    pause() {
      observer.disconnect();
    },
    destroy() {
      observer.disconnect();
      dialog.close();
      dialog.remove();
    },
  };
}
