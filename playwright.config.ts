import { defineConfig, devices } from '@playwright/test';

const port = 4329;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}` },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: { command: `npm run build && npx astro preview --ignore-lock --port ${port}`, url: `http://localhost:${port}/en/`, reuseExistingServer: false, timeout: 180_000 },
});
