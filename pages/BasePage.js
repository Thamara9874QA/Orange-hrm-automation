import { expect } from '@playwright/test';

export class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /** Path relative to baseURL; override in subclasses. */
  get path() {
    return '/';
  }

  async goto() {
    await this.page.goto(this.path);
  }

  async expectUrl(pattern) {
    await expect(this.page).toHaveURL(pattern);
  }
}
