import { t } from './language.js';
import { reducedMotion } from './motion.js';
import { categories, screens, boards, nextLabel, arrow, splash, poster } from './diary-views.js';

// Only demo state and interactions live here. The bilingual presentation
// and its default checklist items are shared across remounts.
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
    const source = active && coverVisible && !reducedMotion.matches ? splash : poster;
    if (film.getAttribute('src') !== source) film.src = source;
    if (step !== 0) return;
    const play = active && phoneVisible;
    const introFilm = phone.querySelector('.trip-film img');
    introFilm.src = play && !reducedMotion.matches ? splash : poster;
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
  reducedMotion.addEventListener('change', syncSplash);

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

  if (Number.isInteger(previousState?.step)) showStep(previousState.step, false);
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
      reducedMotion.removeEventListener('change', syncSplash);
      pages.removeEventListener('click', onClick);
      pages.removeEventListener('submit', onSubmit);
      pages.removeEventListener('change', onChange);
    },
  };
}
