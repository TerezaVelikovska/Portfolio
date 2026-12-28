import { english, t } from './language.js';

const root = './assets/school/cestovni-denicek/';
const splash = root + 'splash.svg';
const poster = root + 'splash.webp';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// Keep each default item in both languages so switching languages preserves
// checked and deleted items without translating a visitor's own entries.
const categories = [
  [
    'cas',
    ['Než pojedu', 'Before I go'],
    ['Platnost pasu nebo občanského průkazu', 'Check my passport or ID expiry date'],
    ['Cestovní pojištění', 'Travel insurance'],
    ['Léky a osobní hygiena', 'Medication and toiletries'],
  ],
  [
    'pomoc',
    ['Nouzové kontakty', 'Emergency contacts'],
    ['Rodinné kontakty', 'Family contacts'],
    ['Pojišťovna', 'Insurance provider'],
    ['Ambasáda', 'Embassy'],
    ['Místní tísňová linka', 'Local emergency number'],
    ['Kontakt na ubytování', 'Accommodation contact'],
  ],
  [
    'autobus',
    ['Doprava', 'Getting around'],
    ['Řidičský průkaz', 'Driver’s license'],
    ['Doprava z letiště', 'Airport transfer'],
    ['Telefonní číslo na taxi', 'Taxi number'],
    ['Hotovost na mýto', 'Cash for tolls'],
    ['Parkování', 'Parking'],
  ],
  [
    'postel',
    ['Ubytování', 'Where to stay'],
    ['Adresa', 'Address'],
    ['Kontakt', 'Contact details'],
    ['Check-in', 'Check-in'],
  ],
  ['prasatko', ['Rozpočet', 'Budget'], ['Hotovost v místní měně', 'Cash in local currency']],
  [
    'dokument',
    ['Cestovní dokumenty', 'Travel documents'],
    ['Pas', 'Passport'],
    ['Občanský průkaz', 'ID card'],
    ['Cestovní pojištění', 'Travel insurance'],
    ['Vízum', 'Visa'],
  ],
  [
    'listek',
    ['Rezervace a vstupenky', 'Bookings and tickets'],
    ['Památky', 'Sights'],
    ['Restaurace', 'Restaurants'],
    ['Program v okolí', 'Local events'],
  ],
  [
    'darek',
    ['Suvenýry', 'Souvenirs'],
    ['Rodiče', 'Parents'],
    ['Kamarádi', 'Friends'],
    ['Magnetka do sbírky', 'A magnet for my collection'],
  ],
  [
    'jidlo',
    ['Restaurace v okolí', 'Places to eat'],
    ['Doporučené podniky', 'Recommended restaurants'],
    ['Otevírací doba', 'Opening hours'],
    ['Jídla, která chci ochutnat', 'Dishes I want to try'],
  ],
  ['list', ['Můj list', 'My list']],
];

const image = (name, alt = '', extension = 'png') =>
  `<img draggable="false" alt="${alt}" src="${root}${name}.${extension}">`;
const arrow = '<i class="trip-arrow" aria-hidden="true"></i>';
const label = (n, text) => `<p class="trip-label"><b>0${n}</b> ${text}</p>`;

// English text sits on the original artwork, in its own coordinate system.
// The Czech images stay intact and are shared between the two languages.
function illustration(file, alt, width, height, copy) {
  if (!english) return `<img draggable="false" alt="${alt}" src="${root}${file}">`;
  return `<svg class="trip-copy" data-src="${file}" role="img" aria-label="${alt}" viewBox="0 0 ${width} ${height}" text-anchor="middle">
    <image href="${root}${file}" width="${width}" height="${height}"/>
    ${copy}
  </svg>`;
}

function screens() {
  const bike = t('Cyklistka projíždí horskou krajinou', 'A cyclist rides through the mountains');
  const title = t('Cestovní deníček', 'Travel Diary');
  const intro = [
    illustration(
      'logo_intro_obrz.png',
      title,
      254,
      285,
      `
      <rect y="243" width="254" height="42" fill="#121212"/>
      <text x="127" y="278" font-size="24" fill="white">TRAVEL DIARY</text>`
    ),
    illustration(
      'postava_pani.png',
      t(
        'Vytvoř si seznam potřebných údajů ke svým cestám',
        'Keep all your trip details together in one checklist'
      ),
      331,
      465,
      `
      <rect y="325" width="331" height="140" fill="#121212"/>
      <text x="165.5" y="375" font-size="30" fill="white">Keep all your trip
        <tspan x="165.5" dy="38">details together</tspan>
        <tspan x="165.5" dy="38">in one checklist</tspan>
      </text>`
    ),
    illustration(
      'kufr_fotak.png',
      t(
        'Už nikdy nezapomeň jedinou část svého plánu nebo potřebné věci na cestu',
        'Keep track of your plans and everything you need to pack'
      ),
      391,
      487,
      `
      <rect y="316" width="391" height="171" fill="#121212"/>
      <text x="195.5" y="370" font-size="31" fill="white">Keep track of
        <tspan x="195.5" dy="38">your plans and</tspan>
        <tspan x="195.5" dy="38">everything you</tspan>
        <tspan x="195.5" dy="38">need to pack</tspan>
      </text>`
    ),
    illustration(
      'notes.png',
      t('Vítej ve svém cestovním deníčku', 'Welcome to your travel diary'),
      325,
      311,
      `
      <rect width="325" height="100" fill="#121212"/>
      <text x="162.5" y="42" font-size="31" fill="#eee">Welcome to your
        <tspan x="162.5" dy="38">travel diary</tspan>
      </text>
      <g transform="translate(106 180) rotate(-10)">
        <rect x="-22" y="-10" width="45" height="15" fill="#44556d"/>
        <rect x="-21" y="2" width="41" height="10" fill="#44556d"/>
        <text y="-4" font-size="5" fill="white">FOR
          <tspan x="0" dy="7">CAREFREE</tspan>
          <tspan x="0" dy="7">MEMORIES</tspan>
        </text>
      </g>`
    ),
  ];
  const banner = illustration(
    'homepage.svg',
    t(
      'Přidávej položky, na které nesmíš zapomenout, pomocí pluska.',
      'Tap the plus to add things you don’t want to forget.'
    ),
    402,
    167,
    `
    <rect x="128" y="19" width="102" height="30" fill="white"/>
    <text x="179.5" y="29" font-size="7.5" font-weight="500" fill="black">Tap the plus to add
      <tspan x="179.5" dy="9">things you don’t want</tspan>
      <tspan x="179.5" dy="9">to forget.</tspan>
    </text>`
  );
  const tip = illustration(
    'plus_pan.png',
    t('Cestovatel ukazuje na přidání vzpomínky', 'A traveler points to the button for adding a memory'),
    380,
    317,
    `
    <rect x="201" y="45" width="170" height="43" fill="white"/>
    <text x="286" y="62" font-size="12" font-weight="500" fill="black">Tap the plus to save your
      <tspan x="286" dy="16">first memory or add another.</tspan>
    </text>`
  );
  const menu = categories
    .map(
      ([icon, name], index) =>
        `<button type="button" data-category="${index}">${image(icon)}<span>${t(...name)}</span></button>`
    )
    .join('');
  return { bike, title, intro, menu, banner, tip };
}

function nextLabel(index, intro) {
  return index === intro.length - 1 ? t('Začínáme', 'Get started') : t('Další', 'Next');
}

function boards({ bike, title, intro, menu, banner, tip }) {
  const first = t('První spuštění', 'Getting started');
  const lists = t('Seznamy na cestu', 'Travel checklists');
  const art = t('Ilustrace', 'Illustrations');
  return `
    <section class="trip-cover" aria-label="${title}">
      <div class="trip-text">
        <p class="trip-kicker">${image('logo_appka', '', 'svg')}${t('Aplikace pro Android', 'Android app')}</p>
        <h2>${t('Cestovní<br>deníček', 'Travel<br>Diary')}</h2>
        <p>${t('Co zařídit před odjezdem, kde přespat a kolik utratit? Deset seznamů pro jednu cestu.', 'Ten lists for one trip. Plan what to do before you leave, where to stay and how much to spend.')}</p>
        <div class="trip-actions">
          <button type="button" data-demo>${t('Vyzkoušet aplikaci', 'Try the app')} ${arrow}</button>
        </div>
      </div>
      <div class="phone trip-film">
        <img src="${poster}" alt="${bike}">
      </div>
      <p class="trip-caption">Android Studio <i></i> Java <i></i> Room</p>
    </section>
    <section class="trip-intro" aria-label="${first}">
      <h2>${first}</h2>
      <div class="trip-steps">
        ${intro.map((entry, index) => `<div>${entry}<span>${nextLabel(index, intro)}</span></div>`).join('')}
      </div>
    </section>
    <section class="trip-lists" aria-label="${lists}">
      <div class="trip-text">
        ${label(3, t('Deset kategorií', 'Ten categories'))}
        <h2>${lists}</h2>
        <p>${t('Vyber kategorii, přidej vlastní položku a odškrtni si ji. Změny zůstanou v ukázce do zavření projektu.', 'Choose a category, add an item and check it off. Your changes stay in the demo until you close the project.')}</p>
        <div class="trip-icons">${menu}</div>
      </div>
      <div class="trip-app">
        <div class="phone" role="group" aria-label="${t('Interaktivní ukázka aplikace', 'Interactive app demo')}"></div>
        <button type="button" data-start>${t('Spustit od začátku', 'Start from the beginning')}</button>
      </div>
    </section>
    <section class="trip-art" aria-label="${art}">
      <div>${label(4, t('Vizuální prvky', 'Visual elements'))}<h2>${art}</h2></div>
      <div class="trip-prints">
        <figure>${banner}<figcaption>${t('Úvodní obrázek kategorií', 'Category banner')}</figcaption></figure>
        <figure>${tip}<figcaption>${t('Nápověda pro přidání vzpomínky', 'How to add a memory')}</figcaption></figure>
        <figure>${image('upload_image', t('Obrázek s horami a symbolem plus', 'Mountains and a plus sign'))}<figcaption>${t('Přidání fotky', 'Add a photo')}</figcaption></figure>
        <figure>${image('logo_appka', t('Kompas', 'Compass'), 'svg')}<figcaption>${t('Ikona aplikace', 'App icon')}</figcaption></figure>
        <figure>${image('vyber', t('Lupa', 'Magnifying glass'), 'svg')}<figcaption>${t('Hledání', 'Search')}</figcaption></figure>
      </div>
    </section>`;
}

// Only the phone on the third page is interactive. Lists live until the project closes.
export function mount(pages, reader, jump, previousState) {
  pages.classList.add('diary-pages');
  const ui = screens();
  const { bike, menu, intro, banner } = ui;
  pages.innerHTML = boards(ui);
  const [cover, , lists] = pages.children;
  const film = cover.querySelector('.trip-film img');
  const app = lists.querySelector('.trip-app');
  const phone = app.querySelector('.phone');
  const icons = lists.querySelectorAll('.trip-icons button');
  const records =
    previousState?.records ??
    categories.map(([, , ...items]) => items.map((name) => ({ name, checked: false })));
  const itemName = (item) => item.text ?? t(...item.name);
  let currentList = null;
  let active = false;
  let coverVisible = false;
  let phoneVisible = false;
  let timer;
  let remaining;
  let started;
  let step;

  function scrollToPhone() {
    // Limit automatic scrolling to the viewer. Keep the restart action in sight when possible.
    const host = reader.getBoundingClientRect();
    const box = (app.offsetHeight <= host.height ? app : phone).getBoundingClientRect();
    if (box.top < host.top || box.bottom > host.bottom) {
      reader.scrollTop += box.top - host.top - Math.max(0, (host.height - box.height) / 2);
    }
    if (box.left < host.left || box.right > host.right) {
      reader.scrollLeft += box.left - host.left - (host.width - box.width) / 2;
    }
  }

  function draw(markup, focus = true, category = -1) {
    stopTimer();
    for (const button of icons) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.category) === category));
    }
    phone.innerHTML = `<div class="trip-view">${markup}</div>`;
    if (focus) {
      phone.querySelector('button')?.focus({ preventScroll: true });
      scrollToPhone();
    }
  }

  function stopTimer() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    remaining = Math.max(0, remaining - (performance.now() - started));
  }

  function syncSplash() {
    const source = active && coverVisible && !reduce.matches ? splash : poster;
    if (film.getAttribute('src') !== source) film.src = source;
    if (step !== 0) return;
    const play = active && phoneVisible;
    const introFilm = phone.querySelector('.trip-film img');
    introFilm.src = play && !reduce.matches ? splash : poster;
    if (play && !timer) {
      started = performance.now();
      timer = setTimeout(() => showStep(1), remaining);
    } else if (!play) stopTimer();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === film) coverVisible = entry.isIntersecting;
        if (entry.target === phone) phoneVisible = entry.isIntersecting;
      }
      syncSplash();
    },
    { root: reader }
  );
  observer.observe(film);
  observer.observe(phone);
  reduce.addEventListener('change', syncSplash);

  function showStep(index, focus = true) {
    currentList = null;
    step = index;
    if (index > intro.length) {
      showMenu();
    } else if (index > 0) {
      draw(
        `<div class="trip-screen">
          ${intro[index - 1]}
          <button type="button" data-next>${nextLabel(index - 1, intro)}</button>
          <button type="button" data-skip>${t('Přeskočit', 'Skip')}</button>
        </div>`,
        focus
      );
    } else {
      draw(
        `<button type="button" data-next class="trip-film" aria-label="${t('Pokračovat na úvodní obrazovku', 'Continue to the welcome screen')}">
        <img src="${poster}" alt="${bike}">
      </button>`,
        focus
      );
      remaining = 3003;
      syncSplash();
    }
  }

  function showMenu(focus = true) {
    currentList = null;
    step = null;
    draw(`<div class="trip-home">${banner}<div class="trip-categories">${menu}</div></div>`, focus);
  }

  let items;
  function showList(index, focus = true) {
    step = null;
    currentList = index;
    items = records[index];
    draw(
      `<div class="trip-list">
      <header><button type="button" data-menu aria-label="${t('Zpět na kategorie', 'Back to categories')}">${arrow}</button>
        <strong>${t(...categories[index][1])}</strong></header>
      <ul aria-label="${t('Položky', 'Items')}"></ul>
      <form><input type="text" aria-label="${t('Nová položka', 'New item')}" placeholder="${t('Přidej novou položku', 'Add a new item')}" required maxlength="160" autocomplete="off">
        <button aria-label="${t('Přidat položku', 'Add item')}" type="submit">+</button></form>
    </div>`,
      focus,
      index
    );
    renderRows();
  }

  function renderRows() {
    const list = phone.querySelector('ul');
    list.replaceChildren();
    for (const [index, item] of items.entries()) {
      const row = document.createElement('li');
      row.innerHTML = `<button type="button" data-delete="${index}">×</button>
        <label><span></span><input type="checkbox" data-item="${index}"></label>`;
      row.querySelector('span').textContent = itemName(item);
      row
        .querySelector('button')
        .setAttribute('aria-label', t('Smazat – ', 'Delete – ') + itemName(item));
      row.querySelector('input').checked = item.checked;
      list.append(row);
    }
    if (!list.childElementCount) list.textContent = t('Zde zatím nic není.', 'No items yet.');
  }

  function confirmDelete(button) {
    const overlay = document.createElement('div');
    overlay.className = 'trip-dialog';
    overlay.setAttribute('role', 'alertdialog');
    const title = t('Vymazání položky', 'Delete item');
    overlay.setAttribute('aria-label', title);
    overlay.innerHTML = `<div><strong>${title}</strong><p></p><span>${t('Opravdu chceš položku smazat?', 'Are you sure you want to delete this item?')}</span>
      <div><button type="button">${t('Zrušit', 'Cancel')}</button><button type="button" data-confirm>${t('Ano', 'Yes')}</button></div></div>`;
    const idx = Number(button.dataset.delete);
    overlay.querySelector('p').textContent = itemName(items[idx]);
    const view = phone.firstElementChild;
    view.inert = true;
    phone.append(overlay);
    const cancel = overlay.querySelector('button');
    cancel.focus({ preventScroll: true });
    const close = (remove) => {
      overlay.remove();
      view.inert = false;
      if (remove) {
        items.splice(idx, 1);
        renderRows();
        phone.querySelector('input[type="text"]').focus({ preventScroll: true });
      } else button.focus({ preventScroll: true });
    };
    overlay.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
      } else if (event.key === 'Tab') {
        event.preventDefault();
        (event.target === cancel ? cancel.nextElementSibling : cancel).focus();
      }
    });
    overlay.addEventListener('click', (event) => {
      if (event.target.closest('button')) close(event.target.hasAttribute('data-confirm'));
    });
    overlay.addEventListener('focusout', (event) => {
      if (overlay.isConnected && event.relatedTarget && !overlay.contains(event.relatedTarget)) {
        overlay.remove();
        view.inert = false;
      }
    });
  }

  function onClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if ('demo' in data) {
      jump(2);
      showMenu();
    } else if ('start' in data) showStep(0);
    else if ('next' in data) showStep(step + 1);
    else if ('skip' in data || 'menu' in data) showMenu();
    else if ('category' in data) showList(Number(data.category));
    else if ('delete' in data) confirmDelete(button);
  }
  function onSubmit(event) {
    event.preventDefault();
    const input = event.target.querySelector('input');
    const text = input.value.trim();
    if (!text) {
      input.value = '';
      input.focus();
      return;
    }
    items.push({ text, checked: false });
    input.value = '';
    renderRows();
    const list = phone.querySelector('ul');
    list.scrollTop = list.scrollHeight;
  }
  function onChange(event) {
    const checkbox = event.target;
    if (!checkbox.matches('[data-item]')) return;
    items[checkbox.dataset.item].checked = checkbox.checked;
  }

  pages.addEventListener('click', onClick);
  pages.addEventListener('submit', onSubmit);
  pages.addEventListener('change', onChange);

  if (previousState?.step != null) showStep(previousState.step, false);
  else if (previousState?.currentList === null) showMenu(false);
  else {
    showList(previousState?.currentList ?? 0, false);
    if (previousState?.draft) phone.querySelector('input[type="text"]').value = previousState.draft;
  }
  return {
    get state() {
      return { records, step, currentList, draft: phone.querySelector('input[type="text"]')?.value };
    },
    pause() {
      active = false;
      syncSplash();
    },
    resume() {
      active = true;
      syncSplash();
    },
    destroy() {
      stopTimer();
      observer.disconnect();
      reduce.removeEventListener('change', syncSplash);
      pages.removeEventListener('click', onClick);
      pages.removeEventListener('submit', onSubmit);
      pages.removeEventListener('change', onChange);
    },
  };
}
