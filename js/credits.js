import { catalog, license, models, reference } from './credits-data.js';
import { t } from './language.js';

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}

function link(url, label) {
  const anchor = element('a', label);
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener';
  return anchor;
}

function modelRow({ label, author, profile, source, title, changes }) {
  const model = link(source, title);
  model.className = 'source';
  return element(
    'li',
    element('b', t(...label)),
    ' ',
    link(profile, author),
    model,
    element('small', t(...changes))
  );
}

export function setupCredits(win) {
  const body = win.querySelector('.window-body');
  function render() {
    const header = element(
      'div',
      element('h2', t(...catalog.title)),
      link(license.url, license.name),
      element('p', t(...catalog.intro))
    );
    header.className = 'catalog';
    body.replaceChildren(
      header,
      element('ul', ...models.map(modelRow)),
      element('h2', t(...catalog.other)),
      element('p', t(...catalog.custom)),
      element(
        'p',
        t(...catalog.reference),
        element('br'),
        link(reference.source, reference.title),
        ' · ',
        reference.author,
        ' · ',
        link(license.url, license.name)
      )
    );
  }
  win.addEventListener(
    'windowopen',
    () => {
      render();
      window.addEventListener('portfolio-language', render);
    },
    { once: true }
  );
}
