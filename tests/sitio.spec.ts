import { test, expect, type Page } from '@playwright/test';

const PAGINAS = [
  { ruta: './', otra: 'Sitios web', enlaceOtra: 'Aplicaciones', meta: '.art' },
  { ruta: 'aplicaciones.html', otra: 'Aplicaciones', enlaceOtra: 'Sitios web', meta: '#iso' },
];

const errores = (page: Page) => {
  const lista: string[] = [];
  page.on('pageerror', (e) => lista.push(e.message));
  page.on('console', (m) => m.type() === 'error' && lista.push(m.text()));
  return lista;
};

for (const p of PAGINAS) {
  test.describe(p.ruta, () => {
    test('carga sin errores y sin desborde lateral', async ({ page }) => {
      const errs = errores(page);
      await page.goto(p.ruta);
      const alto = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < alto; y += 600) await page.evaluate((y) => scrollTo(0, y), y);
      const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      expect(ancho[0]).toBeLessThanOrEqual(ancho[1]);
      expect(errs).toEqual([]);
    });

    test('todos los enlaces de WhatsApp van al número del estudio', async ({ page }) => {
      await page.goto(p.ruta);
      const hrefs = await page.locator('.js-wa').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      expect(hrefs.length).toBeGreaterThan(2);
      for (const h of hrefs) expect(h).toMatch(/^https:\/\/wa\.me\/525518612602\?text=/);
    });

    test('el menú empieza con el enlace a la otra página', async ({ page }) => {
      await page.goto(p.ruta);
      await expect(page.locator('header nav a').first()).toHaveText(p.enlaceOtra);
    });

    test('la animación de portada termina al bajar', async ({ page }) => {
      await page.goto(p.ruta);
      await expect(page.locator(p.meta)).not.toHaveClass(/meta/);
      for (let y = 0; y <= 1600; y += 100) {
        await page.mouse.wheel(0, 100);
        await page.waitForTimeout(30);
      }
      await expect(page.locator(p.meta)).toHaveClass(/meta/);
    });

    test('con "reducir movimiento" todo se ve sin animar', async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.goto(p.ruta);
      await expect(page.locator('html')).not.toHaveClass(/anim/);
      await expect(page.locator(p.meta)).toHaveClass(/meta/);
      await ctx.close();
    });
  });
}

test('el carrusel gira solo', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.locator('#trabajo').scrollIntoViewIfNeeded();
  const activo = () => page.locator('.ring .caso.act').getAttribute('data-n');
  const antes = await activo();
  await page.clock.runFor(6000);
  expect(await activo()).not.toBe(antes);
});
