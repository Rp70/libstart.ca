import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
};
const noSideways = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test('home offers the three extras without adding to the main navigation', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('header nav a')).toHaveCount(3);
  for (const name of ['Library map', 'Library quiz', 'Library bingo']) await expect(page.getByRole('main').getByRole('link', { name })).toBeVisible();
});

test('bingo: keyboard, saved on the device, win, download and reset', async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/en/bingo/');
  await page.getByRole('link', { name: /Open this card ?: Newcomer bingo/ }).click();
  await expect(page.getByRole('heading', { name: 'Newcomer bingo' })).toBeFocused();
  const squares = page.locator('[data-card="newcomer"] .bingo-square');
  await squares.first().focus();
  await page.keyboard.press('Space');
  await expect(squares.first()).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(squares.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('1 of 25 completed')).toBeVisible();
  for (let i = 1; i < 25; i++) await squares.nth(i).click();
  await expect(page.getByText('You completed all 25 activities')).toBeVisible();
  await axe(page);
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download card' }).click()]);
  expect(file.suggestedFilename()).toBe('library-bingo-newcomer.png');
  expect(readFileSync(await file.path()).length).toBeGreaterThan(10_000);
  await page.getByRole('button', { name: 'Reset card' }).click();
  await expect(page.locator('[data-card="newcomer"]').getByText('0 of 25 completed')).toBeVisible();
  await page.goBack();
  expect(requests.filter((u) => !u.startsWith(baseURL!) && !u.startsWith('data:') && !u.startsWith('blob:'))).toEqual([]);
});

test('bingo works when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await page.goto('/en/bingo/#local');
  const square = page.locator('[data-card="local"] .bingo-square').first();
  await square.click();
  await expect(square).toHaveAttribute('aria-pressed', 'true');
});

test('quiz: keyboard from first question to results and again', async ({ page }) => {
  await page.goto('/en/quiz/');
  await axe(page);
  const shown = page.locator('.quiz-question:visible');
  for (let i = 0; i < 10; i++) {
    await expect(shown.getByText(`Question ${i + 1} of 10`)).toBeVisible();
    await shown.locator('.quiz-option').first().focus();
    await page.keyboard.press('Enter');
    await expect(shown.locator('.feedback')).toBeFocused();
    await expect(shown.locator('.mark').getByText('Right answer')).toBeVisible();
    if (i < 2) await axe(page);
    await shown.locator('.next').focus();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('heading', { name: 'Quiz complete' })).toBeFocused();
  // The first option is right for two of the questions.
  await expect(page.locator('#quiz-result')).toHaveText('You answered 2 of 10 correctly (20%).');
  await axe(page);
  await page.getByRole('button', { name: 'Take the quiz again' }).click();
  await expect(shown.getByText('Question 1 of 10')).toBeVisible();
  await expect(shown.locator('.quiz-option').first()).toBeEnabled();
});

test('map: keyboard from the whole country to a library page, nothing leaves the site', async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/en/map/');
  await expect(page.getByText(/228 of 2,923 entries have no postal code/)).toBeVisible();
  await expect(page.getByRole('status')).toContainText('2,695 libraries in view');
  const markers = page.locator('#markers button');
  await expect(markers.first()).toHaveAttribute('aria-label', /libraries near|, /);
  await axe(page);
  await page.locator('#markers [tabindex="0"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(markers.nth(1)).toBeFocused();
  // Keep choosing the biggest group until the list opens.
  for (let i = 0; i < 12 && !(await page.locator('#map-panel').isVisible()); i++) {
    await page.locator('#markers button').filter({ hasText: /\d/ }).first().or(markers.first()).first().press('Enter');
  }
  await expect(page.locator('#map-heading')).toBeFocused();
  await axe(page);
  await page.locator('#map-list a').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(requests.filter((u) => !u.startsWith(baseURL!))).toEqual([]);
});

test('map: province filter, zoom, move and list of what is in view', async ({ page }) => {
  await page.goto('/en/map/');
  await page.getByLabel('Show on the map').selectOption('NS');
  await expect(page.getByRole('status')).toContainText('65 libraries in view');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.getByRole('button', { name: 'Move east' }).click();
  await page.getByRole('button', { name: 'Show all' }).click();
  await page.getByRole('button', { name: 'List the libraries in view' }).click();
  await expect(page.locator('#map-heading')).toHaveText('65 libraries here');
  await expect(page.locator('#map-list li')).toHaveCount(25);
  await page.getByRole('button', { name: 'Show more' }).click();
  await expect(page.locator('#map-list li')).toHaveCount(50);
  await page.getByRole('button', { name: 'Close list' }).click();
  await expect(page.locator('#map-panel')).toBeHidden();
});

test('map: markers keep a position after the window changes size', async ({ page }) => {
  await page.goto('/en/map/');
  await expect(page.locator('#markers button').first()).toBeVisible();
  for (const width of [360, 1440, 768]) {
    await page.setViewportSize({ width, height: 700 });
    await page.screenshot({ fullPage: true });
    await expect.poll(() => page.locator('#markers button').evaluateAll((b) => b.length > 0 && b.every((e) => (e as HTMLElement).style.left !== ''))).toBe(true);
  }
});

test('privacy page explains what bingo saves', async ({ page }) => {
  await page.goto('/en/privacy/');
  await expect(page.getByRole('heading', { name: 'Bingo card' })).toBeVisible();
});

test('French pages: accessibility and no sideways scroll from 360 to 1440', async ({ page }, info) => {
  test.slow();
  for (const path of ['fr/', 'fr/map/', 'fr/quiz/', 'fr/bingo/', 'fr/bingo/#newcomer', 'fr/bingo/#local']) {
    await page.goto(`/${path}`);
    if (path.includes('map')) await expect(page.locator('#markers button').first()).toBeVisible();
    await axe(page);
    if (info.project.name === 'desktop') for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await noSideways(page);
    }
    else await noSideways(page);
  }
});
