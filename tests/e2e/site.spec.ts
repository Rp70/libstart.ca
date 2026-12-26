import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['', 'libraries/', 'libraries/bc/', 'libraries/nb/', 'get-a-card/', 'new-to-canada/', 'about/', 'accessibility/', 'privacy/'];
const DETAIL = 'libraries/on/agincourt-toronto/';
const ORGS = 'libraries/on/';

test('search by city from home opens a library page', async ({ page }) => {
  await page.goto('/en/');
  await page.getByLabel('City or postal code').fill('Surrey');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/\/en\/libraries\/#q=Surrey/);
  await expect(page.getByRole('status')).toContainText('results');
  await page.locator('#list a').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Where this information comes from' })).toBeVisible();
  await page.goBack();
  await expect(page.locator('#list a').first()).toBeVisible();
});

test('postal code search stays on this site', async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/en/libraries/');
  await page.getByLabel('City or postal code').fill('v6b 4x5');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('status')).toContainText('nearest to postal code area V6B');
  await expect(page.locator('#list a').first()).toContainText('km');
  expect(requests.filter((u) => !u.startsWith(baseURL!))).toEqual([]);
  expect(requests.filter((u) => /v6b/i.test(u))).toEqual([]);
});

test('use my location, province filter, show more and clear', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 45.42, longitude: -75.69 });
  await page.goto('/en/libraries/');
  await page.getByRole('button', { name: 'Use my location' }).click();
  await expect(page.getByRole('status')).toContainText('nearest to you');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await page.getByLabel('Province or territory').selectOption('AB');
  await expect(page.locator('#list li')).toHaveCount(25);
  await page.getByRole('button', { name: 'Show more' }).click();
  await expect(page.locator('#list li')).toHaveCount(50);
  await expect(page.locator('#list li').nth(25).locator('a')).toBeFocused();
});

test('a name with Indigenous letters is found and shown in full', async ({ page }) => {
  await page.goto('/en/libraries/#q=necamat');
  await page.locator('#list a').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('n\u0259\u0301c\u0313a\u0294mat ct Strathcona Branch');
});

test('no result gives a clear message', async ({ page }) => {
  await page.goto('/en/libraries/#q=zzzzzz');
  await expect(page.getByRole('status')).toContainText('No library found');
});

test('first card path links to official rules', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('link', { name: 'See the steps' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Get your first library card');
  await expect(page.getByRole('link', { name: 'Official page: Toronto Public Library' })).toHaveAttribute('href', /tpl\.ca/);
  await page.goto(`/en/${DETAIL}`);
  await expect(page.getByRole('link', { name: 'See who can join and what to bring' })).toHaveAttribute('href', '/en/get-a-card/#toronto');
  await expect(page.getByRole('link', { name: 'Report wrong information about this library' })).toHaveAttribute('href', /github\.com\/Rp70\/libstart\.ca\/issues\/new/);
});

test('a misspelled city is suggested and unlisted areas are named', async ({ page }) => {
  await page.goto('/en/libraries/#q=Vancover');
  await expect(page.locator('#help').getByRole('link', { name: 'New Brunswick' })).toHaveAttribute('href', /gnb\.ca/);
  await page.locator('#help').getByRole('link', { name: 'Vancouver', exact: true }).click();
  await expect(page.locator('#list a').first()).toBeVisible();
});

test('results are in view after a search', async ({ page }) => {
  await page.goto('/en/');
  await page.getByLabel('City or postal code').fill('Ottawa');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('#list a').first()).toBeInViewport();
});

test('an entry without contact details offers a next step', async ({ page }) => {
  await page.goto('/en/libraries/on/addington-highlands-twp-flinton/');
  await expect(page.getByRole('link', { name: 'Search the web for this library' })).toBeVisible();
  await page.getByRole('link', { name: 'See library organisation websites' }).click();
  await expect(page.locator('#organisations a').first()).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('home offers browsing instead of a search box that would lose the query', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.search-form')).toBeHidden();
    await page.getByRole('link', { name: 'Browse by province or territory' }).click();
    await expect(page).toHaveURL(/\/en\/libraries\/$/);
  });
});

test('provinces without open data say so and link to the official page', async ({ page }) => {
  await page.goto('/en/libraries/nb/');
  await expect(page.getByRole('heading', { name: /New Brunswick is not yet listed here/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Official library page for New Brunswick' })).toHaveAttribute('href', /gnb\.ca/);
});

test('language switch keeps the page', async ({ page }) => {
  await page.goto('/en/get-a-card/');
  await page.getByRole('link', { name: 'Français' }).click();
  await expect(page).toHaveURL(/\/fr\/get-a-card\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test('keyboard: skip link and search', async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('City or postal code')).toBeFocused();
  await page.keyboard.type('Calgary');
  await page.keyboard.press('Enter');
  await expect(page.locator('#list a').first()).toBeVisible();
});

test('sponsors, root redirect and 404', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/en\/$/);
  for (const name of ['Inside View Global', 'Kanovate']) {
    const logo = page.getByRole('img', { name });
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
  const res = await page.goto('/en/nope/');
  expect(res!.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

for (const lang of ['en', 'fr']) {
  test(`accessibility (${lang})`, async ({ page }) => {
    test.slow();
    for (const path of [...PAGES, DETAIL, ORGS, 'libraries/#q=V6B', 'libraries/#q=zzzzzz']) {
      await page.goto(`/${lang}/${path}`);
      if (path.includes('#q=V6B')) await expect(page.locator('#list a').first()).toBeVisible();
      if (path.includes('zzz')) await expect(page.locator('#help a').first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
      expect(violations.map((v) => `${path}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
    }
  });
}

test('no sideways scroll at common widths', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'widths are set explicitly');
  test.slow();
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['en/', 'fr/', 'fr/libraries/#q=V6B', 'en/libraries/qc/', `fr/${DETAIL}`, 'fr/get-a-card/', 'fr/new-to-canada/', 'en/about/']) {
      await page.goto(`/${path}`);
      if (path.includes('#')) await expect(page.locator('#list a').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
});
