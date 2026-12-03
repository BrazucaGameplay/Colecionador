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


test('controles de combate usam dimensões compactas e o novo ícone de ataque', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?e2e=1', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#game canvas')).toBeVisible({ timeout: 120_000 });
  await expect(page.locator('#loading-screen')).toHaveClass(/is-hidden/, { timeout: 120_000 });

  const controls = await page.evaluate(() => {
    const skills = [...document.querySelectorAll('.html-game-ui__skill-button')];
    const auto = document.querySelector('.html-game-ui__auto-attack');
    const icon = auto?.querySelector('.html-game-ui__auto-attack-glyph');
    return {
      skills: skills.map(button => {
        const rect = button.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
      auto: auto ? (() => {
        const rect = auto.getBoundingClientRect();
        return { width: rect.width, height: rect.height, text: auto.textContent.trim() };
      })() : null,
      iconSrc: icon?.getAttribute('src'),
      iconLoaded: Boolean(icon?.naturalWidth)
    };
  });

  expect(controls.skills).toHaveLength(3);
  for (const skill of controls.skills) {
    expect(skill.width).toBeGreaterThanOrEqual(44);
    expect(skill.width).toBeLessThanOrEqual(52);
    expect(skill.height).toBe(skill.width);
  }
  expect(controls.auto.width).toBeGreaterThanOrEqual(52);
  expect(controls.auto.width).toBeLessThanOrEqual(56);
  expect(controls.auto.height).toBe(controls.auto.width);
  expect(controls.auto.text).toBe('');
  expect(controls.iconSrc).toContain('auto-attack-slash.svg');
  expect(controls.iconLoaded).toBe(true);
});
