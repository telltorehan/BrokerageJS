import { test as base } from '@playwright/test';

/**
 * Base test for the provider module. Adds a 5 second pause at the end of
 * each test in headed runs, so whoever is watching can see where it
 * finished. Headless runs have nobody watching, so they skip it.
 */
export const test = base.extend<{ headedPause: void }>({
  headedPause: [
    async ({ page, headless }, use, testInfo) => {
      await use();
      if (headless) return;
      testInfo.setTimeout(testInfo.timeout + 10_000);
      // if the page already crashed the real error is reported by the test,
      // a second one from here would only add noise
      await page.waitForTimeout(5000).catch(() => {});
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
