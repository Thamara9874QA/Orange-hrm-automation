import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/index.js';
import { ApiClient } from '../utils/ApiClient.js';
import { env } from '../config/env.js';

/**
 * Custom fixtures:
 *  - loginPage: OrangeHRM login page object
 *  - api: ApiClient bound to the request context
 */
export const test = base.extend({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  api: async ({ request }, use) => use(new ApiClient(request)),
});

export { expect, env };
