import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';
import { env } from '../config/env.js';

// The public demo is slow: checks that follow a navigation get more time than the 5s default.
const NAV = { timeout: 30_000 };

/** OrangeHRM login page (and the reset-password page reached from it). */
export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Login' });
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.forgotPasswordLink = page.getByText('Forgot your password?');
    this.invalidCredentialsAlert = page.getByRole('alert').filter({ hasText: 'Invalid credentials' });
    this.requiredMessages = page.locator('.oxd-input-field-error-message', { hasText: 'Required' });
    // Dashboard / user menu (post-login)
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.userMenu = page.locator('.oxd-userdropdown-tab');
    this.logoutLink = page.getByRole('menuitem', { name: 'Logout' });
    // Reset password page
    this.resetHeading = page.getByRole('heading', { name: 'Reset Password' });
    this.resetUsername = page.getByPlaceholder('Username');
    this.resetCancelButton = page.getByRole('button', { name: 'Cancel' });
    this.resetSubmitButton = page.getByRole('button', { name: 'Reset Password' });
  }

  get path() {
    return `${env.orangehrm.baseURL}/auth/login`;
  }

  url(relative) {
    return `${env.orangehrm.baseURL}${relative}`;
  }

  async goto() {
    // The public demo is slow; wait for DOM only and allow extra time.
    // Retry once if the navigation or heading render fails because the site/network is flaky.
    for (let attempt = 1; ; attempt++) {
      try {
        await this.page.goto(this.path, { waitUntil: 'domcontentloaded', timeout: 45_000 });
        await expect(this.heading).toBeVisible({ timeout: 20_000 });
        return;
      } catch (error) {
        if (attempt >= 2) throw error;
      }
    }
  }

  async fillCredentials(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
  }

  async login(username = env.orangehrm.admin.username, password = env.orangehrm.admin.password) {
    await this.fillCredentials(username, password);
    await this.loginButton.click();
  }

  async expectLoggedIn() {
    await expect(this.page).toHaveURL(/\/dashboard\/index/, NAV);
    await expect(this.dashboardHeading).toBeVisible(NAV);
  }

  async expectOnLoginPage() {
    await expect(this.page).toHaveURL(/\/auth\/login/, NAV);
    await expect(this.heading).toBeVisible(NAV);
  }

  async expectInvalidCredentials() {
    await expect(this.invalidCredentialsAlert).toBeVisible(NAV);
    await expect(this.page).toHaveURL(/\/auth\/login/, NAV);
  }

  async expectRequiredCount(count) {
    await expect(this.requiredMessages).toHaveCount(count);
  }

  async logout() {
    await this.userMenu.click();
    await this.logoutLink.click();
  }

  async openForgotPassword() {
    await this.forgotPasswordLink.click();
    await expect(this.page).toHaveURL(/\/auth\/requestPasswordResetCode/, NAV);
    await expect(this.resetHeading).toBeVisible(NAV);
  }
}
