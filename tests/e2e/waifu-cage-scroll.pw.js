import { test, expect } from '@playwright/test';

test('Jaula mantém a primeira fileira acessível e permite rolar até a última carta', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?e2e=1', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#game canvas')).toBeVisible({ timeout: 120_000 });
  await expect(page.locator('#loading-screen')).toHaveClass(/is-hidden/, { timeout: 120_000 });
  await page.waitForFunction(() => typeof window.__colecionadorE2E?.openPanel === 'function', null, { timeout: 30_000 });

  await page.evaluate(() => window.__colecionadorE2E.openPanel('waifus'));
  const grid = page.locator('[data-panel-key="waifus"] .html-game-ui__card-grid');
  await expect(grid).toBeVisible();

  await page.evaluate(() => {
    const grid = document.querySelector('[data-panel-key="waifus"] .html-game-ui__card-grid');
    grid.replaceChildren();
    for (let index = 0; index < 9; index += 1) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'html-game-ui__card-tile';
      const art = document.createElement('span');
      art.className = 'html-game-ui__waifu-card-art';
      const image = document.createElement('img');
      image.className = 'html-game-ui__card-image';
      image.alt = '';
      image.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect width="200" height="300" fill="#71304a"/></svg>');
      art.append(image);
      const quantity = document.createElement('span');
      quantity.className = 'html-game-ui__card-quantity';
      quantity.textContent = '1';
      tile.append(art, quantity);
      grid.append(tile);
    }
    grid.scrollTop = 0;
  });

  const atTop = await grid.evaluate(element => {
    const gridRect = element.getBoundingClientRect();
    const first = element.firstElementChild.getBoundingClientRect();
    const last = element.lastElementChild.getBoundingClientRect();
    const art = element.firstElementChild.querySelector('.html-game-ui__waifu-card-art').getBoundingClientRect();
    return {
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      scrollTop: element.scrollTop,
      alignContent: getComputedStyle(element).alignContent,
      touchAction: getComputedStyle(element).touchAction,
      firstTop: first.top,
      firstBottom: first.bottom,
      gridTop: gridRect.top,
      gridBottom: gridRect.bottom,
      artRatio: art.height / art.width
    };
  });

  expect(atTop.alignContent).toBe('start');
  expect(atTop.touchAction).toBe('pan-y');
  expect(atTop.scrollHeight).toBeGreaterThan(atTop.clientHeight);
  expect(atTop.scrollTop).toBe(0);
  expect(atTop.firstTop).toBeGreaterThanOrEqual(atTop.gridTop - 1);
  expect(atTop.firstBottom).toBeLessThanOrEqual(atTop.gridBottom + 1);
  expect(atTop.artRatio).toBeCloseTo(1.5, 1);

  const atBottom = await grid.evaluate(element => {
    element.scrollTop = element.scrollHeight;
    const gridRect = element.getBoundingClientRect();
    const last = element.lastElementChild.getBoundingClientRect();
    return {
      scrollTop: element.scrollTop,
      maxScroll: element.scrollHeight - element.clientHeight,
      lastBottom: last.bottom,
      gridBottom: gridRect.bottom
    };
  });

  expect(atBottom.maxScroll).toBeGreaterThan(0);
  expect(atBottom.scrollTop).toBe(atBottom.maxScroll);
  expect(atBottom.lastBottom).toBeLessThanOrEqual(atBottom.gridBottom + 1);
});
