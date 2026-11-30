import { test, expect } from '@playwright/test';

const viewports = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 }
];

for (const viewport of viewports) {
  test(`inicializa o jogo sem erros em ${viewport.width}x${viewport.height}`, async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.setViewportSize(viewport);
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const canvas = page.locator('#game canvas');
    await expect(canvas).toBeVisible({ timeout: 120_000 });
    await expect(page.locator('#loading-screen')).toHaveClass(/is-hidden/, { timeout: 120_000 });

    const dimensions = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      documentWidth: document.documentElement.scrollWidth,
      documentHeight: document.documentElement.scrollHeight,
      gameWidth: document.querySelector('#game').getBoundingClientRect().width,
      gameHeight: document.querySelector('#game').getBoundingClientRect().height
    }));

    expect(dimensions.viewportWidth).toBe(viewport.width);
    expect(dimensions.viewportHeight).toBe(viewport.height);
    expect(dimensions.documentWidth).toBeLessThanOrEqual(viewport.width);
    expect(dimensions.documentHeight).toBeLessThanOrEqual(viewport.height);
    expect(dimensions.gameWidth).toBeCloseTo(viewport.width, 0);
    expect(dimensions.gameHeight).toBeCloseTo(viewport.height, 0);
    expect(pageErrors).toEqual([]);
  });
}
