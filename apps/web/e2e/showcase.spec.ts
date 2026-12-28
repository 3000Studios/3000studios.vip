import { test, expect } from 'playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/(googlesyndication|doubleclick|google-analytics)/, (route) => route.abort());
  await page.addInitScript(() =>
    localStorage.setItem(
      '3000-consent-v1',
      JSON.stringify({ analytics: false, ads: false, timestamp: Date.now() }),
    ),
  );
});

test('showcase filters lead to the correct collections', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.sx-card')).toHaveCount(10);
  await page.getByRole('button', { name: 'Books', exact: true }).click();
  await expect(page.locator('.sx-card')).toHaveCount(2);
  await expect(page.getByRole('status')).toContainText('2 showcases');
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(page.locator('.sx-card')).toHaveCount(3);
  await page.getByRole('button', { name: 'Everything', exact: true }).click();
  await page.locator('.sx-card').first().click();
  await expect(page).toHaveURL(/aeropocalypse/);
});

for (const width of [320, 390, 768, 1440]) {
  test(`showcase and menu remain usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('#sx-title')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(overflow).toBe(false);
    const menu = page.getByRole('button', { name: 'Open menu', exact: true });
    const box = await menu.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    await menu.click();
    await expect(page.getByRole('banner').getByRole('button', { name: 'Close menu', exact: true })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open menu', exact: true })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
}

test('decorative motion respects the system preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.sx-orbit').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.sx-surface--header i').first()).toHaveCSS('animation-name', 'none');
});

for (const slug of [
  'designing-a-creative-portfolio-that-is-easy-to-explore',
  'choosing-your-next-read-from-an-independent-book-catalog',
]) {
  test(`original editorial is readable: ${slug}`, async ({ page }) => {
    await page.goto(`/blog/${slug}`);
    await expect(page.locator('h1')).toHaveCount(1);
    const text = await page.locator('main').innerText();
    expect(text.split(/\s+/).length).toBeGreaterThan(400);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://3000studios.vip/blog/${slug}`,
    );
  });
}
