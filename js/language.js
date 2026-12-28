// Each visit starts with the Czech document. A language change stays in this tab.
export let english = false;

export function t(cs, en) {
  return english ? en : cs;
}

export function setupLanguage() {
  const selector = document.querySelector('.language-switch');
  const buttons = selector.querySelectorAll('[data-language]');

  // Capture the original copy once, after the reader controls have been cloned.
  // Leave the actual elements in place so open windows keep their state.
  const bindings = [];
  for (const [source, attribute] of [
    ['data-en', null],
    ['data-en-label', 'aria-label'],
    ['data-en-task', 'data-task'],
    ['data-en-href', 'href'],
    ['data-en-content', 'content'],
  ]) {
    for (const node of document.querySelectorAll('[' + source + ']')) {
      const cs = attribute ? node.getAttribute(attribute) : node.textContent;
      const en = node.getAttribute(source);
      bindings.push(() => {
        if (attribute) node.setAttribute(attribute, t(cs, en));
        else node.textContent = t(cs, en);
      });
    }
  }

  selector.addEventListener('click', (event) => {
    const button = event.target.closest('[data-language]');
    if (!button) return;
    const lang = button.dataset.language;
    if (lang === document.documentElement.lang) return;
    english = lang === 'en';
    document.documentElement.lang = lang;
    for (const option of buttons) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    for (const translate of bindings) translate();
    window.dispatchEvent(new Event('portfolio-language'));
  });
}
