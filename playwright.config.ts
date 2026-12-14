import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://nextbrokerage.carecubed.org',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testDir: './tests',
      testIgnore: ['**/provider/**', '**/auth/**'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'provider-login',
      testDir: './tests/auth',
      testMatch: /provider\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'provider',
      testDir: './tests/provider',
      dependencies: ['provider-login'],
      retries: 0,
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/provider.json',
      },
    },
  ],
});
