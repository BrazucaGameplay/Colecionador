import { test, expect } from '@playwright/test';

test('inicia perseguição e aplica o primeiro ataque sem bloquear o Chromium', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push({ message: error.message, stack: error.stack }));

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/?e2e=1', { waitUntil: 'domcontentloaded' });
  const canvas = page.locator('#game canvas');
  await expect(canvas).toBeVisible({ timeout: 120_000 });
  await expect(page.locator('#loading-screen')).toHaveClass(/is-hidden/, { timeout: 120_000 });
  await page.waitForFunction(() => Boolean(window.__colecionadorE2E), null, { timeout: 30_000 });

  // Simula um Android intermediário: viewport mobile e CPU limitada em 4x.
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.evaluate(() => {
    window.__colecionadorLongTasks = [];
    if (typeof PerformanceObserver !== 'undefined' &&
        PerformanceObserver.supportedEntryTypes?.includes('longtask')) {
      const observer = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) window.__colecionadorLongTasks.push(entry.duration);
      });
      observer.observe({ type: 'longtask', buffered: false });
      window.__colecionadorLongTaskObserver = observer;
    }
  });

  const scenario = await page.evaluate(() => window.__colecionadorE2E.startCombat(240));
  expect(scenario.initialHealth).toBeGreaterThan(0);

  await expect.poll(async () => page.evaluate(({ id, initialHealth }) => {
    const state = window.__colecionadorE2E.getCombatState(id);
    return Boolean(state && state.health < initialHealth && state.distance <= 150);
  }, { id: scenario.id, initialHealth: scenario.initialHealth }),
  { timeout: 60_000, intervals: [250, 500, 1000] }).toBe(true);

  const result = await page.evaluate(id => ({
    state: window.__colecionadorE2E.getCombatState(id),
    longTasks: [...(window.__colecionadorLongTasks || [])]
  }), scenario.id);

  console.log('E2E_COMBAT_DIAGNOSTIC', JSON.stringify({ scenario, result, pageErrors }));

  expect(result.state.health).toBeLessThan(scenario.initialHealth);
  expect(result.state.distance).toBeLessThanOrEqual(150);
  expect(Math.max(0, ...result.longTasks)).toBeLessThan(500);
  expect(pageErrors).toEqual([]);
});
