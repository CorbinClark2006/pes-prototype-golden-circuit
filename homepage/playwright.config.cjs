const { defineConfig, devices } = require('../journey/node_modules/@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  outputDir: '../journey/test-results/homepage',
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8000',
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'], browserName: 'webkit' } },
  ],
  webServer: {
    command: 'python3 -m http.server 8000 --bind 127.0.0.1 --directory ..',
    url: 'http://127.0.0.1:8000/',
    reuseExistingServer: true,
  },
});
