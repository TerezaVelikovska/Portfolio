import { english, t } from './language.js';

const root = './assets/school/cestovni-denicek/';
const splash = root + 'splash.svg';
const poster = root + 'splash.webp';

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
        <p class="trip-kicker">${image('logo_appka', '', 'svg')}${t('Android aplikace', 'Android app')} · 2024</p>
        <h2>${t('Cestovní<br>deníček', 'Travel<br>Diary')}</h2>
        <p>${t('Co zařídit před odjezdem, kde přespat a kolik utratit? Deset seznamů pro jednu cestu.', 'Ten lists for one trip. Plan what to do before you leave, where to stay and how much to spend.')}</p>
        <div class="trip-actions">
          <button type="button" data-demo>${t('Vyzkoušet aplikaci', 'Try the app')} ${arrow}</button>
        </div>
      </div>
      <div class="phone trip-film">
        <img src="${poster}" alt="${bike}">
      </div>
      <p class="trip-caption">Figma <i></i> Android Studio <i></i> Java <i></i> Room</p>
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

export { categories, screens, boards, nextLabel, arrow, splash, poster };
