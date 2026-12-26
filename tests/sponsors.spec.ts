import { test, expect } from '@playwright/test';

test.describe('Footer sponsors', () => {
  test('links to each sponsor with a logo, in a new tab', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer.getByRole('heading', { name: 'Sponsors' })).toBeVisible();

    for (const [name, url] of [
      ['Inside View Global', 'https://insideviewglobal.com'],
      ['Kanovate', 'https://kanovate.ca'],
    ]) {
      const link = footer.getByRole('link', { name });
      await expect(link).toHaveAttribute('href', url);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener sponsored');

      const logo = link.getByRole('img', { name });
      await logo.scrollIntoViewIfNeeded();
      await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
  });
});
