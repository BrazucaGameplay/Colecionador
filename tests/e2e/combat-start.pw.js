import { test, expect } from '@playwright/test';

test('persegue um monstro real e inicia o ataque no runtime Phaser', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#game canvas')).toBeVisible({ timeout: 120_000 });
  await page.waitForFunction(() => {
    const game = window.__COLECIONADOR_E2E__;
    return Boolean(game?.scene?.getScene('Game')?.initialized);
  }, null, { timeout: 120_000 });

  const scenario = await page.evaluate(() => {
    const game = window.__COLECIONADOR_E2E__;
    const scene = game.scene.getScene('Game');
    const player = scene.player;
    const navigation = scene.navigation;
    const entries = [...scene.monsterManager.entries.values()].filter(entry => entry.entity.alive);
    if (!entries.length) throw new Error('O mundo iniciou sem nenhum monstro disponível para o teste.');

    const candidates = [
      [360, 0], [-360, 0], [0, 360], [0, -360],
      [260, 260], [-260, 260], [260, -260], [-260, -260]
    ];
    let selectedPoint = null;
    let preflightPathLength = 0;
    for (const [dx, dy] of candidates) {
      const point = navigation.findNearestWalkablePoint(player.x + dx, player.y + dy);
      if (!point) continue;
      const distance = Math.hypot(point.x - player.x, point.y - player.y);
      if (distance <= 150 || distance > 750) continue;
      const path = navigation.findPath(player.x, player.y, point.x, point.y, 4000);
      if (path.length) {
        selectedPoint = point;
        preflightPathLength = path.length;
        break;
      }
    }
    if (!selectedPoint) throw new Error('Não foi possível encontrar uma rota caminhável curta para o teste.');

    const targetEntry = entries[0];
    for (const entry of entries) {
      if (entry === targetEntry) continue;
      entry.entity.setPosition(player.x + 1100, player.y + 1100);
    }
    targetEntry.entity.setPosition(selectedPoint.x, selectedPoint.y);
    const targetId = targetEntry.entity.id;
    const initialHealth = targetEntry.entity.health;
    const now = scene.time.now;

    const pathSamples = [];
    const originalFindPath = navigation.findPath.bind(navigation);
    navigation.findPath = (...args) => {
      const startedAt = performance.now();
      const result = originalFindPath(...args);
      pathSamples.push({
        durationMs: performance.now() - startedAt,
        maxNodes: args[4] ?? null,
        pathLength: result.length
      });
      return result;
    };

    const frameMetrics = { frames: 0, maxGapMs: 0, lastFrameAt: performance.now(), longTasks: [] };
    const observeFrame = timestamp => {
      frameMetrics.frames++;
      frameMetrics.maxGapMs = Math.max(frameMetrics.maxGapMs, timestamp - frameMetrics.lastFrameAt);
      frameMetrics.lastFrameAt = timestamp;
      requestAnimationFrame(observeFrame);
    };
    requestAnimationFrame(observeFrame);
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver(list => {
          for (const entry of list.getEntries()) frameMetrics.longTasks.push(entry.duration);
        });
        observer.observe({ type: 'longtask', buffered: false });
        window.__COLECIONADOR_E2E_LONG_TASK_OBSERVER__ = observer;
      } catch {}
    }
    window.__COLECIONADOR_E2E_METRICS__ = frameMetrics;
    window.__COLECIONADOR_E2E_PATH_SAMPLES__ = pathSamples;

    scene.monsterManager.updateActivation(now);
    scene.combat.update(now);

    if (scene.combat.targetId !== targetId) {
      throw new Error('O CombatSystem não selecionou o monstro preparado para o cenário.');
    }
    if (!scene.movement.destination) {
      throw new Error('A perseguição não criou um destino automático.');
    }

    return {
      targetId,
      initialHealth,
      startDistance: Math.hypot(selectedPoint.x - player.x, selectedPoint.y - player.y),
      preflightPathLength,
      initialDestination: { ...scene.movement.destination }
    };
  });

  try {
    await page.waitForFunction(({ targetId, initialHealth }) => {
      const scene = window.__COLECIONADOR_E2E__?.scene?.getScene('Game');
      const target = scene?.monsterManager?.entries?.get(targetId)?.entity;
      return Boolean(target && target.health < initialHealth);
    }, scenario, { timeout: 30_000 });
  } catch {
    const diagnostics = await page.evaluate(({ targetId }) => {
      const scene = window.__COLECIONADOR_E2E__?.scene?.getScene('Game');
      const target = scene?.monsterManager?.entries?.get(targetId)?.entity;
      return {
        player: scene?.player && { x: scene.player.x, y: scene.player.y, moving: scene.player.moving },
        target: target && { x: target.x, y: target.y, health: target.health, alive: target.alive },
        combatTargetId: scene?.combat?.targetId,
        movementDestination: scene?.movement?.destination,
        routeLength: scene?.movement?.route?.length,
        pathSamples: window.__COLECIONADOR_E2E_PATH_SAMPLES__,
        frameMetrics: window.__COLECIONADOR_E2E_METRICS__
      };
    }, scenario);
    throw new Error('O combate não aplicou dano em 30 segundos. Diagnóstico: ' + JSON.stringify(diagnostics));
  }

  const finalMetrics = await page.evaluate(() => {
    const metrics = window.__COLECIONADOR_E2E_METRICS__;
    window.__COLECIONADOR_E2E_LONG_TASK_OBSERVER__?.disconnect();
    return {
      ...metrics,
      pathSamples: window.__COLECIONADOR_E2E_PATH_SAMPLES__
    };
  });

  expect(finalMetrics.frames).toBeGreaterThan(20);
  expect(finalMetrics.maxGapMs).toBeLessThan(1000);
  expect(pageErrors).toEqual([]);
  expect({ scenario, finalMetrics, consoleErrors }).toBeTruthy();
});
