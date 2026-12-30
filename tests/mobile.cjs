// node tests/mobile.cjs http://127.0.0.1:4173/ webkit
const assert = require('node:assert/strict');
const { checkPaper, checkCredits } = require('./content.cjs');
const { chromium, firefox, webkit } = require('playwright-core');
const [, , url = 'http://127.0.0.1:4173/', engine = 'chromium'] = process.argv;

async function run() {
  const browserType = { chromium, firefox, webkit }[engine];
  assert(browserType, 'Choose chromium, firefox or webkit');
  const browser = await browserType.launch({
    executablePath: engine === 'chromium' ? process.env.CHROME_BIN : undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      locale: 'en-US',
      isMobile: engine !== 'firefox',
      reducedMotion: 'reduce',
    });
    const errors = [];
    const requests = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => requests.push(new URL(request.url()).pathname));
    await page.goto(url);
    // Both WebGL and the still fallback should allow entry into the desktop.
    await page.waitForFunction(
      () =>
        document.body.classList.contains('rendering') ||
        document.querySelector('.still img')?.naturalWidth > 0
    );
    assert(
      !requests.some((path) => path.includes('/classic-fitness/')),
      'Project requested in the room'
    );

    // First launch in portrait, before any resize, must work even when the
    // browser's preferred language is English.
    assert.equal(await page.locator('html').getAttribute('lang'), 'cs');
    const description = page.locator('meta[name="description"]');
    assert.match(await description.getAttribute('content'), /Portfolio Terezy/);
    const csTitle = await checkPaper(page);
    assert(
      !requests.some((path) =>
        /\/(?:school|graphics|icons)\/|\/(?:desktop\.webp|click\.mp3|player\.svg|sound_\w+\.svg)$/.test(
          path
        )
      ),
      'Desktop media loaded in the room'
    );
    await page.locator('[data-language="en"]').tap();
    const intro = page.locator('.room-intro');
    assert.match(await intro.innerText(), /Tap the monitor to open it/);
    assert.match(await description.getAttribute('content'), /interactive 3D portfolio/);
    assert((await checkPaper(page)) < csTitle, 'The English title should have shorter strokes');
    assert.equal(await page.locator('.paper .interaction-label').textContent(), 'about me');
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.locator('.paper .interaction-label').evaluate((label) => {
        const sheet = label.parentElement;
        const scaleY = Number(getComputedStyle(label).scale.split(' ')[1] || 1);
        return label.offsetWidth < sheet.clientWidth && label.offsetHeight * scaleY < sheet.clientHeight;
      }),
      'English label should fit on the paper'
    );
    await page.locator('.paper').tap();
    assert(await intro.isHidden());
    const letter = page.locator('#letter');
    await letter.waitFor();
    assert.equal(await letter.locator('h1').textContent(), 'Hi, I’m Tereza!');
    assert.match(await letter.locator('p').last().textContent(), /what I’ve been working on/);
    for (const [width, height] of [
      [360, 800],
      [800, 360],
      [360, 800],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForFunction(
        (w) => {
          const sheet = document.querySelector('#letter');
          return (
            innerWidth === w &&
            sheet.scrollWidth === sheet.clientWidth &&
            sheet.scrollHeight <= sheet.clientHeight + 1 &&
            sheet.getBoundingClientRect().bottom <= innerHeight
          );
        },
        width,
        { timeout: 5000 }
      );
    }
    await letter.tap();
    await page.waitForSelector('body[data-view="room"] .monitor');
    const enter = async () => {
      await page.locator('.monitor').tap();
      await page.waitForSelector('body[data-view="desktop"] .screen:not([inert])');
    };
    const command = async (item) => {
      await page.locator('.start-mark').tap();
      await page.locator('[data-command="' + item + '"]').tap();
    };
    await enter();
    const hasVideo = (await page.locator('#video video[src], #video video source[src]').count()) > 0;
    assert.deepEqual(await page.locator('.shortcut .caption').allTextContents(), [
      'Graphic design',
      'School projects',
      ...(hasVideo ? ['Video'] : []),
      'Hello World',
    ]);
    assert.equal(
      requests.some((path) => path.endsWith('/icons/youtube.svg')),
      hasVideo
    );
    await command('credits');
    await page.locator('#credits').waitFor();
    assert.equal(await page.locator('#credits li b').first().textContent(), 'Room');
    await checkCredits(page, 'en');
    await command('restart');
    await page.waitForSelector('body.ready:not([data-switching]) .screen:not([inert])');
    assert(await page.locator('#credits').isHidden());
    await page.locator('.leave').tap();
    await page.waitForSelector('body[data-view="room"] .monitor');
    const glass = await page.locator('.monitor').boundingBox();
    const desktop = await page.locator('.screen').boundingBox();
    assert(Math.abs(desktop.width - glass.width) < 1, 'Desktop should fill the monitor after Esc');
    await enter();
    await page.locator('.shortcut[aria-controls="school"]').tap();
    const school = page.locator('#school');
    assert.deepEqual(await school.locator('.project span').allTextContents(), [
      'Android app',
      'Computer graphics',
    ]);
    await school.locator('[data-project="pocitacova-grafika"]').tap();
    await school.locator('.art-pages').waitFor();
    assert.equal(await school.locator('.photo h2').textContent(), 'The World Through a Lens');
    await school.locator('.close').tap();
    await command('off');
    await page.waitForSelector('body[data-view="room"]:not(.ready) .monitor');
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    await page.reload();
    await page.waitForSelector('body.placed');
    assert.equal(await page.locator('html').getAttribute('lang'), 'cs');
    assert.match(await intro.innerText(), /otevřeš klepnutím na monitor/);
    await enter();
    assert(await intro.isHidden());
    await page.locator('.shortcut[aria-controls="graphics"]').tap();
    const card = page.locator('[data-project="classic-fitness"]');
    await card.locator('img').evaluate((image) => image.decode());
    await card.tap();
    const reader = page.locator('#project-reader');
    await reader
      .locator('img')
      .first()
      .evaluate((image) => image.decode());
    await page.locator('#graphics [aria-label="Posunout dolů"]').tap();
    await page.waitForFunction(() => document.querySelector('#project-reader').scrollTop > 0);

    const pageChoice = page.locator('#graphics .page-picker select');
    await pageChoice.selectOption({ index: 6 });
    await page.setViewportSize({ width: 800, height: 360 });
    await page.waitForFunction(
      () => innerWidth > innerHeight && document.querySelector('#project-reader').clientWidth > 600
    );
    await page.waitForFunction(() => {
      const viewport = document.getElementById('project-reader');
      const pages = viewport.querySelectorAll('.reader-page');
      return Math.abs(viewport.scrollTop - (pages[6].offsetTop - pages[0].offsetTop)) <= 2;
    });
    assert.equal(await pageChoice.evaluate((choice) => choice.selectedIndex), 6);
    await page.locator('#graphics .page-next').tap();
    await page.waitForFunction(
      () => document.querySelector('#graphics .page-picker select').selectedIndex === 7
    );
    await page.locator('#graphics .projects-back').tap();
    await card.waitFor();
    await page.locator('#graphics .close').tap();
    await page.keyboard.press('Escape');
    await page.waitForSelector('body[data-view="room"] .monitor');
    assert.deepEqual(errors, []);
    console.log('Passed touch and rotation smoke test:', engine);
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
