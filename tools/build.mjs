// Dev works directly from index.html. Pages only ships bundled browser code and assets.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { build, transform } from 'esbuild';
import { optimizeGeometry } from './room-geometry.mjs';

const outdir = '_site';
const entryPoints = ['css/main.css', 'js/main.js', 'js/room-worker.js'];
const target = 'es2022';

// Do not publish bundles left over from an older local build.
await rm(outdir, { recursive: true, force: true });
await mkdir(outdir);

// The print is visible in WebGL and both fallback renders. Give each image a
// new path when its bytes change, even on caches that ignore query strings.
const roomImages = new Map();
for (const name of ['gear', 'desk', 'desk-lit']) {
  const file = name + '.webp';
  const bytes = await readFile('assets/room/' + file);
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  roomImages.set(file, name + '-' + hash + '.webp');
}

function versionRoomImages(source) {
  for (const [file, versioned] of roomImages) source = source.replaceAll(file, versioned);
  return source;
}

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
  // Rewrite before bundling so the JS and worker hashes also reflect the artwork.
  plugins: [
    {
      name: 'room-images',
      setup(builder) {
        builder.onLoad({ filter: /[/\\]room(-renderer)?\.js$/ }, async ({ path }) => ({
          contents: versionRoomImages(await readFile(path, 'utf8')),
          loader: 'js',
        }));
      },
    },
  ],
  metafile: true,
});

let html = versionRoomImages(await readFile('index.html', 'utf8'));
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

for (const [file, versioned] of roomImages) {
  await rename(outdir + '/assets/room/' + file, outdir + '/assets/room/' + versioned);
}

const geometry = await readFile('assets/room/room.bin');
const packed = optimizeGeometry(geometry);
await writeFile(outdir + '/assets/room/room.bin', packed);
console.log('Verified 3D geometry:', geometry.length, '→', packed.length, 'bytes');

// The standalone project summaries must also work without a JS bundle.
for (const file of ['projekty.html', 'projects.html']) {
  await writeFile(outdir + '/' + file, versionRoomImages(await readFile(file, 'utf8')));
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
