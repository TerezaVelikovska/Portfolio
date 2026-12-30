// Project metadata is shared by the two desktop galleries. Only opening a card
// loads its interactive module, images and project-specific CSS.
export const projects = {
  'cestovni-denicek': {
    pages: ['Cestovní deníček', 'První spuštění', 'Seznamy na cestu', 'Ilustrace'],
    pagesEn: ['Travel Diary', 'Getting started', 'Travel checklists', 'Illustrations'],
    stylesheet: './assets/school/cestovni-denicek/diary.css?v=2',
    load: () => import('./travel-diary.js'),
  },
  'pocitacova-grafika': {
    pages: ['Plakáty', 'Svět skrz objektiv', 'Budoucnost robotiky', 'Etikety Aqualora', 'Aqualora'],
    pagesEn: [
      'Posters',
      'The World Through a Lens',
      'The Future of Robotics',
      'Aqualora labels',
      'Aqualora',
    ],
    stylesheet: './assets/school/pocitacova-grafika/art.css?v=2',
    load: () => import('./school-art.js'),
  },
  'classic-fitness': {
    revision: 2,
    pages: [
      'Obálka',
      'Hlavní znak',
      'Stavba znaku',
      'Varianty loga',
      'Ochranná zóna',
      'Barevné varianty',
      'Chybné použití',
      'Paleta barev',
      'Teko',
      'Barlow',
      'Permanentka',
      'Vizualizace permanentky',
      'Instagram',
      'Tričko a lahev',
      'Animace – rotace znaku',
      'Animace – písmena a koruna',
      'Tiráž',
    ],
    pagesEn: [
      'Cover',
      'Main logo',
      'Logo anatomy',
      'Logo variations',
      'Clear space',
      'Color variations',
      'Incorrect use',
      'Color palette',
      'Teko',
      'Barlow',
      'Gym pass',
      'Gym pass mockup',
      'Instagram',
      'T-shirt and bottle',
      'Logo spin',
      'Letters and crown',
      'Colophon',
    ],
    photos: [1, 12, 13, 14],
    videos: [15, 16],
  },
};

// Cache successful loads by URL without mutating the project descriptions.
const styles = new Map();
export function loadStyles({ stylesheet }) {
  if (!styles.has(stylesheet)) {
    const ready = new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = stylesheet;
      link.onload = () => resolve();
      link.onerror = () => {
        link.remove();
        styles.delete(stylesheet);
        reject(new Error('Project stylesheet unavailable'));
      };
      document.head.append(link);
    });
    styles.set(stylesheet, ready);
  }
  return styles.get(stylesheet);
}
