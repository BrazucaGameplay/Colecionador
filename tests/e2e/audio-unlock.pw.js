import { test, expect } from '@playwright/test';

test('ambiente regional inicia no primeiro toque que desbloqueia o áudio do Phaser', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?e2e=1', { waitUntil: 'domcontentloaded' });
  const canvas = page.locator('#game canvas');
  await expect(canvas).toBeVisible({ timeout: 120_000 });
  await expect(page.locator('#loading-screen')).toHaveClass(/is-hidden/, { timeout: 120_000 });
  await page.waitForFunction(() => typeof window.__colecionadorE2E?.getAudioState === 'function', null, { timeout: 30_000 });

  const before = await page.evaluate(() => window.__colecionadorE2E.getAudioState());
  expect(before.locked).toBe(true);
  expect(before.ambientKey).toBe('ambience-forest-island-01');
  expect(before.ambientPlaying).toBe(false);

  await canvas.click({ position: { x: 180, y: 400 } });
  await expect.poll(() => page.evaluate(() => window.__colecionadorE2E.getAudioState()), {
    timeout: 10_000, intervals: [100, 250, 500]
  }).toMatchObject({ locked: false, ambientPlaying: true });
});
