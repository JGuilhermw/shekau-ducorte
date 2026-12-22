const { test, expect } = require('@playwright/test');

test('hero, links de agendamento e corte animado', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Shekau' })).toBeVisible();
  const agendar = page.locator('a[href="https://ig.me/m/shekau_ducorte"]');
  await expect(agendar).toHaveCount(4);
  await expect(page.locator('html')).toHaveClass(/is-cut/);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `shots/${info.project.name}-hero.png` });
  await page.screenshot({ path: `shots/${info.project.name}-full.png`, fullPage: true });
});

test('dá pra riscar e apagar', async ({ page }, info) => {
  await page.goto('/#risque');
  const pad = page.locator('.pad');
  await pad.scrollIntoViewIfNeeded();
  const b = await pad.boundingBox();
  await page.mouse.move(b.x + 40, b.y + b.height - 40);
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(b.x + 40 + i * (b.width - 80) / 20, b.y + b.height - 40 - Math.sin(i / 3) * 60 - i * 5);
  await page.mouse.up();
  await expect(pad).toHaveClass(/is-used/);
  await pad.screenshot({ path: `shots/${info.project.name}-pad.png` });
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Salvar desenho' }).click();
  await (await dl).saveAs(`shots/${info.project.name}-desenho.png`);
  await page.getByRole('button', { name: 'Apagar' }).click();
  await expect(pad).not.toHaveClass(/is-used/);
});

test('sem rolagem horizontal', async ({ page }) => {
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('galeria carrega as 5 fotos', async ({ page }, info) => {
  await page.goto('/#cortes');
  const imgs = page.locator('.tiras img');
  await expect(imgs).toHaveCount(5);
  for (const img of await imgs.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(i => i.complete && i.naturalWidth)).toBeGreaterThan(0);
  }
  await page.locator('.cortes').screenshot({ path: `shots/${info.project.name}-gallery.png` });
});

test('botão fixo de agendar aparece no celular ao rolar', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('/');
  const dock = page.locator('.dock');
  await expect(dock).not.toHaveClass(/is-on/);
  await page.locator('#cortes').evaluate(e => e.scrollIntoView());
  await expect(dock).toHaveClass(/is-on/);
  await expect(dock).toHaveAttribute('href', 'https://ig.me/m/shekau_ducorte');
});
