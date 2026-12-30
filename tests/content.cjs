const assert = require('node:assert/strict');

// The sketch is deliberately abstract. Compare the extents of the strokes
// with DOM lines, without depending on a particular engine's font rasterizer.
async function checkPaper(page) {
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const canvas = document.querySelector('.paper canvas');
    const { width, height } = canvas;
    const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    const letter = document.getElementById('letter');
    const box = letter.getBoundingClientRect();
    const scale = (0.85 * width) / box.width;
    const range = document.createRange();
    const ends = [];
    for (const paragraph of letter.children) {
      range.selectNodeContents(paragraph);
      for (const rect of range.getClientRects()) {
        const y = Math.round(
          height / 2 + (rect.top + rect.height * 0.55 - box.top - box.height / 2) * scale
        );
        const expected = Math.round(width / 2 + (rect.right - box.left - box.width / 2) * scale);
        let last = 0;
        for (let row = y - 3; row <= y + 4; row++) {
          for (let col = last; col < width; col++) {
            if (pixels[(row * width + col) * 4 + 3] > 60) last = col;
          }
        }
        ends.push([expected, last]);
      }
    }
    return ends;
  });
  assert(result.length > 4);
  for (const [expected, actual] of result) {
    assert(Math.abs(expected - actual) < 11, 'Paper line ends at ' + actual + ', expected ' + expected);
  }
  return result[0][1];
}

async function checkCredits(page, lang) {
  const url = await page.locator('link[rel="author"]').evaluate((el) => el.href);
  assert.equal(await page.locator('a.credits').evaluate((el) => el.href), url);
  assert(new URL(url).pathname.endsWith(lang === 'en' ? '/credits-en.txt' : '/credits.txt'));
  const file = await page.request.get(url);
  assert(file.ok());
  const text = await file.text();
  const credits = page.locator('#credits .window-body');
  const rows = await credits
    .locator('li')
    .evaluateAll((items) =>
      items.map((item) => [
        item.querySelector('b').textContent,
        item.querySelector('a').textContent,
        item.querySelector('a').href,
        item.querySelector('.source').textContent,
        item.querySelector('.source').href,
        item.querySelector('small').textContent,
      ])
    );
  assert.equal(rows.length, 26);
  assert.equal(new Set(rows.map((row) => row[4])).size, rows.length);
  for (const row of rows) {
    for (const field of row) assert(field && text.includes(field), 'Missing credit: ' + field);
  }
  for (const link of ['https://creativecommons.org/licenses/by/4.0/', 'https://skfb.ly/oIZTS']) {
    assert(text.includes(link));
    assert((await credits.locator('a[href="' + link + '"]').count()) > 0);
  }
  assert(await credits.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  assert(
    await credits
      .locator('a')
      .evaluateAll((links) =>
        links.every(
          (a) => a.protocol === 'https:' && a.target === '_blank' && a.relList.contains('noopener')
        )
      )
  );
}

// Check what a reader can reach without running the room or clicking the monitor.
async function checkOverview(browser, url) {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 360, height: 800 },
  });
  try {
    await page.goto(url);
    const readIcons = () =>
      page
        .locator('link[rel="icon"]')
        .evaluateAll((links) => links.map((el) => [el.sizes.value, el.href]));
    const icons = await readIcons();
    assert.deepEqual(icons.map(([size]) => size).sort(), ['16x16', '32x32']);
    for (const [size, href] of icons) {
      const actual = await page.evaluate(async (src) => {
        const icon = new Image();
        icon.src = src;
        await icon.decode();
        return icon.naturalWidth + 'x' + icon.naturalHeight;
      }, href);
      assert.equal(actual, size, href);
    }
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const cards = await page
      .locator('[data-project]')
      .evaluateAll((nodes) => nodes.map((n) => n.dataset.project));
    const ids = data.hasPart.map((item) => item.url.split('#')[1]);
    const years = data.hasPart.map((item) => item.dateCreated).filter(Boolean);
    assert.deepEqual(years, ['2026', '2024', '2023']);
    assert.deepEqual([...ids].sort(), [...cards, 'portfolio'].sort());
    assert.equal(data.author.name, await page.locator('meta[name=author]').getAttribute('content'));
    for (const selector of ['head link[rel=alternate]', 'noscript a']) {
      const links = await page
        .locator(selector)
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
      assert.deepEqual(links, data.relatedLink);
    }
    await page.locator('noscript a').first().click();
    for (const [i, lang] of ['cs', 'en'].entries()) {
      assert.equal(page.url(), new URL(data.relatedLink[i], url).href);
      assert.deepEqual(await readIcons(), icons);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      const articles = page.locator('main article');
      assert.deepEqual(await articles.locator('time').allTextContents(), years);
      assert.deepEqual(await articles.evaluateAll((nodes) => nodes.map((n) => n.id)), ids);
      if (lang === 'cs') {
        assert.deepEqual(
          await articles.locator('h2').allTextContents(),
          data.hasPart.map((item) => item.name)
        );
      }
      // Navigation can commit before the stylesheet and typeface have arrived.
      await page.waitForLoadState('load');
      const layout = await page.evaluate(async () => {
        await document.fonts.ready;
        return {
          display: getComputedStyle(document.querySelector('article')).display,
          width: document.documentElement.scrollWidth,
          viewport: innerWidth,
        };
      });
      assert.equal(layout.display, 'grid', 'Missing overview styles for ' + lang);
      assert(layout.width <= layout.viewport, lang + ' overview overflows: ' + layout.width);
      assert.equal(await page.locator('.intro a').evaluate((a) => a.href), new URL('./', url).href);
      await page.locator('header a').click();
    }
    console.log(
      'Passed favicons, both static project summaries and structured metadata without JavaScript'
    );
  } finally {
    await page.close();
  }
}

module.exports = { checkPaper, checkCredits, checkOverview };
