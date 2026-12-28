// Dev works directly from index.html. Pages only ships bundled browser code and assets.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { build, transform } from 'esbuild';
import { optimizeGeometry } from './room-geometry.mjs';

const outdir = '_site';
const entryPoints = ['css/main.css', 'js/main.js', 'js/room-worker.js'];
const target = 'es2022';

// Do not publish bundles left over from an older local build.
await rm(outdir, { recursive: true, force: true });
await mkdir(outdir);

const { metafile } = await build({
  entryPoints,
  outbase: '.',
  outdir,
  entryNames: '[dir]/[name]-[hash]',
  bundle: true,
  splitting: true,
  chunkNames: 'js/[name]-[hash]',
  format: 'esm',
  target,
  minify: true,
  // Keep the original media, relative URLs and pixel-art cursors as authored.
  external: ['../assets/*'],
  metafile: true,
});

let html = await readFile('index.html', 'utf8');
for (const [file, { entryPoint, bytes, imports }] of Object.entries(metafile.outputs)) {
  if (!entryPoints.includes(entryPoint)) continue;
  const url = file.slice(outdir.length + 1);
  if (!html.includes('./' + entryPoint)) throw new Error('Missing HTML entry: ' + entryPoint);
  html = html.replace('./' + entryPoint, './' + url);
  console.log(url, bytes, 'bytes');
  if (entryPoint !== 'js/main.js') continue;
  // Start the entry point's shared modules in parallel. Never preload a project.
  for (const { kind, path, external } of imports) {
    if (kind !== 'import-statement' || external) continue;
    const link = '<link rel="modulepreload" href="./' + path.slice(outdir.length + 1) + '">';
    html = html.replace('    <script type="module"', '    ' + link + '\n    <script type="module"');
  }
}

// Keep unassigned icon artwork in the repository for future projects.
const shortcuts = new Set(
  Array.from(html.matchAll(/data-icon="([^"]+)"/g), (match) => match[1] + '.svg')
);
shortcuts.add('youtube.svg'); // This shortcut is inserted when a video source is provided.
await cp('assets', outdir + '/assets', {
  recursive: true,
  filter: (path) =>
    !path.startsWith('assets/icons/') ||
    !path.endsWith('.svg') ||
    shortcuts.has(path.slice('assets/icons/'.length)),
});

const geometry = await readFile('assets/room/room.bin');
const packed = optimizeGeometry(geometry);
await writeFile(outdir + '/assets/room/room.bin', packed);
console.log('Verified 3D geometry:', geometry.length, '→', packed.length, 'bytes');

// The standalone project summaries must also work without a JS bundle.
for (const file of ['projekty.html', 'projects.html']) {
  await cp(file, outdir + '/' + file);
}
for (const path of [
  'assets/school/cestovni-denicek/diary.css',
  'assets/school/pocitacova-grafika/art.css',
  'css/overview.css',
]) {
  const css = await readFile(path, 'utf8');
  const { code } = await transform(css, { loader: 'css', minify: true, target });
  await writeFile(outdir + '/' + path, code);
}
await writeFile(outdir + '/index.html', html);
