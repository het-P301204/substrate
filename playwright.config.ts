import { defineConfig, devices } from '@playwright/test'

/** Tests of the built app, as it would be served: with its security headers and its service worker. Run `npm run build` first.
 *  They use Chrome when it is installed. Without it: `npx playwright install chromium`, then set PW_CHANNEL to an empty text.
 *  Firefox and Safari's engine: `npx playwright install firefox webkit`. */
const channel = (process.env.PW_CHANNEL ?? 'chrome') || undefined, port = Number(process.env.PW_PORT ?? 5192)
export default defineConfig({
  testDir: 'e2e', outputDir: 'test-results', fullyParallel: true, workers: process.env.CI ? 2 : 6, timeout: 45_000, expect: { timeout: 8_000 }, reporter: [['list']], retries: 0,
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure', serviceWorkers: 'block' },
  webServer: { command: `npm run preview -- --port ${port} --strictPort`, url: `http://localhost:${port}`, reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1300, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel }, testMatch: /(routes|journeys|access|navigation|dashboard|assessment)\.spec\.ts/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /journeys\.spec\.ts/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: /(journeys|navigation|dashboard)\.spec\.ts/ },
  ],
})
