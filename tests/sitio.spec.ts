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
  await page.clock.runFor(9000);
  expect(await activo()).not.toBe(antes);
});

test('el carrusel se arrastra y cae en la tarjeta siguiente', async ({ page }, info) => {
  test.skip(info.project.name === 'celular', 'el arrastre con mouse se prueba en computadora');
  await page.goto('./');
  await page.locator('#trabajo').scrollIntoViewIfNeeded();
  const activo = () => page.locator('.ring .caso.act').getAttribute('data-n');
  const antes = await activo();
  const caja = (await page.locator('.orbit').boundingBox())!;
  const y = caja.y + caja.height / 2;
  await page.mouse.move(caja.x + caja.width / 2, y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(caja.x + caja.width / 2 - i * 25, y);
  await page.mouse.up();
  await expect.poll(activo).not.toBe(antes);
});

test('las preguntas se abren y se cierran', async ({ page }) => {
  await page.goto('./');
  const d = page.locator('#preguntas details').first();
  await d.locator('summary').scrollIntoViewIfNeeded();
  await d.locator('summary').click();
  await expect(d).toHaveAttribute('open', '');
  await expect.poll(() => d.evaluate((el) => el.classList.contains('animando'))).toBe(false);
  await d.locator('summary').click();
  await expect.poll(() => d.evaluate((el) => (el as HTMLDetailsElement).open)).toBe(false);
});

test('el menú marca la sección actual', async ({ page }, info) => {
  test.skip(info.project.name === 'celular', 'en celular el menú solo muestra el enlace a la otra página');
  await page.goto('./');
  await page.locator('#paquetes').scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, 200));
  await expect(page.locator('header nav a[href="#paquetes"]')).toHaveAttribute('aria-current', 'true');
});

test.describe('compartir y buscadores', () => {
  for (const p of [
    { ruta: './', imagen: 'og/web.png' },
    { ruta: 'aplicaciones.html', imagen: 'og/aplicaciones.png' },
  ]) {
    test(`${p.ruta} tiene tarjeta para compartir y no se indexa todavía`, async ({ page, request }) => {
      await page.goto(p.ruta);
      const og = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(og).toMatch(new RegExp(`^https://.+/${p.imagen.replace('.', '\\.')}$`));
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
      // INDEXAR = false hasta tener dominio propio
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      // la imagen existe en el sitio compilado
      const local = await request.get(p.imagen);
      expect(local.status()).toBe(200);
      expect(local.headers()['content-type']).toContain('image/png');
    });
  }

  test('la portada trae datos de negocio local válidos', async ({ page }) => {
    await page.goto('./');
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const datos = JSON.parse(json ?? '{}');
    expect(datos['@type']).toBe('ProfessionalService');
    expect(datos.telephone).toContain('55 1861 2602');
  });

  test('robots.txt deja rastrear pero no anuncia el sitemap mientras no se indexa', async ({ request }) => {
    const r = await request.get('robots.txt');
    const texto = await r.text();
    expect(texto).toContain('Allow: /');
    expect(texto).not.toContain('Disallow');
    expect(texto).not.toContain('Sitemap:');
  });

  test('una ruta que no existe muestra la página 404 con salida al inicio', async ({ page }) => {
    const r = await page.goto('no/existe');
    expect(r?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Esta ruta no lleva a ningún lado.');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await page.getByRole('link', { name: 'Ir al inicio' }).click();
    await expect(page.locator('h1')).toContainText('Sitios web que llenan tu');
  });
});

test('cada clic a WhatsApp se registra como conversión', async ({ page, context }) => {
  await context.route('https://wa.me/**', (r) => r.abort());
  await page.addInitScript(() => {
    (window as unknown as { eventos: unknown[] }).eventos = [];
    (window as unknown as { umami: unknown }).umami = {
      track: (n: string, d: unknown) => (window as unknown as { eventos: unknown[] }).eventos.push([n, d]),
    };
  });
  await page.goto('./');
  await page.locator('header .js-wa').click({ modifiers: [] });
  const eventos = await page.evaluate(() => (window as unknown as { eventos: unknown[] }).eventos);
  expect(eventos).toEqual([['WhatsApp', expect.objectContaining({ origen: 'encabezado' })]]);
});
