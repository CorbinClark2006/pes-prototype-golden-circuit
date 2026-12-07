const previous = require('../homepage/playwright.config.cjs');

module.exports = {
  ...previous,
  testDir: './tests',
  outputDir: '../journey/test-results/site',
  timeout: 120_000,
};
