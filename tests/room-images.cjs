const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');

// Check what Pages actually serves, including the fallback used without WebGL.
module.exports = async function checkRoomImages(browser, base) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  try {
    const images = new Map();
    for (const name of ['gear', 'desk', 'desk-lit']) {
      const file = name + '.webp';
      const bytes = await readFile(join(__dirname, '../assets/room', file));
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      images.set(name, { file, bytes, hash });
    }

    const url = new URL('index.html', base);
    url.searchParams.set('v', images.get('gear').hash);
    const requested = new Set();
    page.context().on('request', (request) => requested.add(request.url()));
    await page.goto(url.href);
    await page.waitForSelector('body.rendering, .still img:nth-child(2)', { state: 'attached' });
    const rendering = await page.locator('body.rendering').count();
    const bundled = !(await page.locator('script[src="./js/main.js"]').count());
    for (const [name, { file, bytes, hash }] of images) {
      const asset = new URL('assets/room/' + (bundled ? name + '-' + hash + '.webp' : file), base);
      if (name === 'desk' || name === (rendering ? 'gear' : 'desk-lit')) {
        assert(requested.has(asset.href), 'Room did not request ' + asset.href);
      }
      const result = await page.request.get(asset.href);
      assert(
        result.ok() && (await result.body()).equals(bytes),
        'Unexpected room image at ' + asset.href
      );
      console.log('Verified room image', asset.pathname, bytes.length, 'bytes');
    }
    console.log('Passed room image check', url.href, rendering ? 'WebGL' : 'fallback');
  } finally {
    await page.close();
  }
};
