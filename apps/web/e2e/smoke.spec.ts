import { expect, test } from '@playwright/test';

test.describe('localized routing and SEO', () => {
  test('redirects the root to a locale', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/(en|ta)$/);
  });

  for (const locale of ['en', 'ta'] as const) {
    test(`home renders in ${locale} with hreflang`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('link[rel="alternate"][hreflang="ta-IN"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
      await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
    });
  }

  test('serves a sitemap with both languages', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.ok()).toBe(true);
    const xml = await res.text();
    expect(xml).toContain('/en/numerology');
    expect(xml).toContain('/ta/grahas/sani');
    expect(xml).toContain('/en/rasis/simmam');
    expect(xml).toContain('/ta/nakshatras/aswini');
    expect(xml).toContain('/en/tools');
    expect(xml).toContain('/en/today');
    expect(xml).toContain('/ta/calendar');
    expect(xml).toContain('/en/glossary');
    expect(xml).toContain('/en/learn/the-twelve-bhavas');
  });

  test('shows a localized not-found page', async ({ page }) => {
    const res = await page.goto('/ta/no-such-star');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('நட்சத்திரம்');
  });
});

test.describe('numerology', () => {
  test('counts a name and names its graha', async ({ page }) => {
    await page.goto('/en/numerology');
    await page.getByRole('textbox', { name: 'Name' }).fill('Murugan');
    await page.getByRole('button', { name: 'Reveal' }).click();
    await expect(page.getByText('The warrior')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('link', { name: 'Mars' }).first()).toBeVisible();
    await expect(page).toHaveURL(/name=Murugan/);
  });

  test('reads Tamil names and opens shared links', async ({ page, isMobile }) => {
    await page.goto(
      '/ta/numerology?name=%E0%AE%AE%E0%AF%81%E0%AE%B0%E0%AF%81%E0%AE%95%E0%AE%A9%E0%AF%8D&system=chaldean',
    );
    // Phones fold the form away after a reveal so the result has the screen.
    if (!isMobile) await expect(page.locator('input[lang="en"]')).toHaveValue('Murugan');
    await expect(page.getByText('வீரர்')).toBeVisible({ timeout: 15_000 });
  });

  test('switches to Pythagorean', async ({ page }) => {
    await page.goto('/en/numerology?name=Murugan&system=pythagorean');
    await expect(page.getByRole('link', { name: 'Read about number 5' })).toBeVisible({
      timeout: 15_000,
    });
  });
});

test('language switch keeps the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The switch sits in the menu on phones');
  await page.goto('/en/grahas/guru');
  await page.getByRole('button', { name: 'தமிழ்' }).first().click();
  await expect(page).toHaveURL(/\/ta\/grahas\/guru$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
});
