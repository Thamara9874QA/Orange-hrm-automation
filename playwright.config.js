// @ts-check
import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env.js';

const isCI = !!process.env.CI;
const browserProject = (name, device) => ({
  name,
  use: { ...devices[device] },
  testIgnore: /api[\\/]/,
});

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: env.baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },
  projects: [
    browserProject('chromium', 'Desktop Chrome'),
    browserProject('firefox', 'Desktop Firefox'),
    browserProject('webkit', 'Desktop Safari'),
    {
      name: 'api',
      testMatch: /api[\\/].*\.spec\.js/,
      use: { baseURL: env.apiBaseURL },
    },
  ],
});
