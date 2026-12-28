import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { catalog, license, models, reference } from '../js/credits-data.js';

function text(locale) {
  const translate = (pair) => pair[locale];
  const rows = models.map(({ label, title, author, profile, source, changes }, index) =>
    [
      String(index + 1).padStart(2, '0') + '  ' + translate(label) + ' — ' + title,
      author + ' · ' + profile,
      source,
      translate(changes),
    ].join('\n')
  );
  return (
    [
      translate(catalog.title),
      translate(catalog.intro) + '\n' + license.url,
      ...rows,
      translate(catalog.other),
      translate(catalog.custom),
      [
        `${translate(catalog.reference)} — ${reference.title}`,
        `${reference.author} · ${reference.source}`,
        `${license.name} · ${license.url}`,
      ].join('\n'),
    ].join('\n\n') + '\n'
  );
}

assert.equal(new Set(models.map((model) => model.source)).size, models.length, 'Duplicate credit');
for (const { profile, source, author, title, label, changes } of models) {
  assert(
    author && title && label[0] && label[1] && changes[0] && changes[1],
    'Incomplete credit: ' + title
  );
  assert.match(profile, /^https:\/\/sketchfab\.com\//);
  assert.match(source, /^https:\/\/(sketchfab\.com\/3d-models|skfb\.ly)\//);
}
for (const [locale, file] of ['credits.txt', 'credits-en.txt'].entries()) {
  const path = new URL('../assets/room/' + file, import.meta.url);
  const output = text(locale);
  if (process.argv.includes('--write')) await writeFile(path, output);
  else assert.equal(await readFile(path, 'utf8'), output, 'Run npm run credits to refresh ' + file);
}
console.log(models.length, 'model credits and one additional reference verified in both languages.');
