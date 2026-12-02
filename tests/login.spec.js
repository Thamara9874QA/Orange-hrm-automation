// OrangeHRM login tests. Credentials come from .env (ADMIN_USER, ADMIN_PASS).
// spec: specs/login-plan.md
import { test, expect, env } from '../fixtures/index.js';

const { username: ADMIN_USER, password: ADMIN_PASS } = env.orangehrm.admin;

test.describe('OrangeHRM Login', () => {
  // Shared public demo site: allow more time per test and per assertion.
  // 180s leaves room for LoginPage.goto()'s one retry (2 x 45s load + heading wait).
  test.describe.configure({ timeout: 180_000 });
  test.use({ actionTimeout: 30_000, navigationTimeout: 45_000 });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test.describe('1. Login Page UI', () => {
    test('1.1 Login page renders all expected elements @smoke', async ({ page, loginPage }) => {
      // 1. Navigate to the login page (done in beforeEach) and check its elements
      await expect(page).toHaveTitle('OrangeHRM');
      await expect(loginPage.heading).toBeVisible();
      await expect(page.getByText(`Username : ${ADMIN_USER}`)).toBeVisible();
      await expect(page.getByText(`Password : ${ADMIN_PASS}`)).toBeVisible();
      await expect(loginPage.username).toBeVisible();
      await expect(loginPage.username).toHaveValue('');
      await expect(loginPage.password).toBeVisible();
      await expect(loginPage.password).toHaveValue('');
      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.forgotPasswordLink).toBeVisible();
      await expect(page.getByText('OrangeHRM OS 5.9')).toBeVisible();
      await expect(page.getByRole('link', { name: 'OrangeHRM, Inc' })).toBeVisible();

      // 2. Check the four social links href attributes (no navigation)
      await expect(page.locator('a[href*="linkedin.com/company/orangehrm"]')).toHaveCount(1);
      await expect(page.locator('a[href*="facebook.com/OrangeHRM"]')).toHaveCount(1);
      await expect(page.locator('a[href*="twitter.com/orangehrm"]')).toHaveCount(1);
      await expect(page.locator('a[href*="youtube.com/c/OrangeHRMInc"]')).toHaveCount(1);
    });

    test('1.2 Password field masks input @smoke', async ({ loginPage }) => {
      // 1. Open login page and type into Password
      await loginPage.password.fill(ADMIN_PASS);
      await loginPage.username.fill(ADMIN_USER);
      await expect(loginPage.password).toHaveAttribute('type', 'password');
      // Username has no explicit type attribute (defaults to text); it must not be masked.
      await expect(loginPage.username).not.toHaveAttribute('type', 'password');
      await expect(loginPage.username).toHaveValue(ADMIN_USER);
    });
  });

  test.describe('2. Successful Login and Logout', () => {
    test('2.1 Login with valid credentials via Login button @smoke', async ({ page, loginPage }) => {
      // 1. Enter Username and Password
      await loginPage.fillCredentials(ADMIN_USER, ADMIN_PASS);
      await expect(loginPage.requiredMessages).toHaveCount(0);

      // 2. Click 'Login'
      await loginPage.loginButton.click();
      await loginPage.expectLoggedIn();
      await expect(page).toHaveURL(loginPage.url('/dashboard/index'));
      for (const item of ['Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info', 'Performance', 'Dashboard', 'Directory', 'Maintenance', 'Claim', 'Buzz']) {
        await expect(page.getByRole('link', { name: item, exact: true })).toBeVisible();
      }
      await expect(loginPage.userMenu).toBeVisible();
      await expect(loginPage.invalidCredentialsAlert).toHaveCount(0);
    });

    test('2.2 Login submitted with Enter key @smoke', async ({ loginPage }) => {
      // 1. Fill credentials and press Enter in the Password field
      await loginPage.fillCredentials(ADMIN_USER, ADMIN_PASS);
      await loginPage.password.press('Enter');
      await loginPage.expectLoggedIn();
    });

    test('2.2 Enter key with empty fields shows Required @smoke', async ({ loginPage }) => {
      // 2. Focus the Username field with both fields empty and press Enter
      await loginPage.username.focus();
      await loginPage.username.press('Enter');
      await loginPage.expectRequiredCount(2);
      await loginPage.expectOnLoginPage();
    });

    test('2.3 Keyboard-only navigation (Tab order) @smoke', async ({ page, loginPage }) => {
      // 1. Username focused, Tab through the form and submit with Enter
      await loginPage.username.focus();
      await page.keyboard.type(ADMIN_USER);
      await page.keyboard.press('Tab');
      await expect(loginPage.password).toBeFocused();
      await page.keyboard.type(ADMIN_PASS);
      await page.keyboard.press('Tab');
      await expect(loginPage.loginButton).toBeFocused();
      await page.keyboard.press('Enter');
      await loginPage.expectLoggedIn();
    });

    test('2.4 Logout returns to login page @smoke', async ({ page, loginPage }) => {
      // 1. Log in
      await loginPage.login();
      await loginPage.expectLoggedIn();

      // 2. Open the user dropdown
      await loginPage.userMenu.click();
      await expect(page.getByRole('menuitem')).toHaveText(['About', 'Support', 'Change Password', 'Logout']);

      // 3. Click 'Logout'
      await loginPage.logoutLink.click();
      await loginPage.expectOnLoginPage();
      await expect(loginPage.username).toHaveValue('');
      await expect(loginPage.password).toHaveValue('');

      // 4. Browser Back
      await page.goBack();
      await expect(loginPage.dashboardHeading).toHaveCount(0);
      await expect(page).toHaveURL(/\/auth\/login/);

      // 5. Navigate directly to a protected module
      await page.goto(loginPage.url('/pim/viewPimModule'), { waitUntil: 'domcontentloaded' });
      await loginPage.expectOnLoginPage();
    });

    test('2.5 Session persists after page reload @smoke', async ({ page, loginPage }) => {
      // 1. Log in
      await loginPage.login();
      await loginPage.expectLoggedIn();

      // 2. Reload the page
      await page.reload({ waitUntil: 'domcontentloaded' });
      await loginPage.expectLoggedIn();
      await expect(loginPage.loginButton).toHaveCount(0);
    });

    test('2.6 Authenticated user visiting login URL is redirected to dashboard @smoke', async ({ page, loginPage }) => {
      // 1. Log in, then navigate to the login URL
      await loginPage.login();
      await loginPage.expectLoggedIn();
      await page.goto(loginPage.path, { waitUntil: 'domcontentloaded' });
      await loginPage.expectLoggedIn();
      await expect(loginPage.loginButton).toHaveCount(0);
    });
  });

  test.describe('3. Invalid Credentials', () => {
    test('3.1 Wrong username and wrong password @smoke', async ({ loginPage }) => {
      // 1. Enter wrong username and password; click Login
      await loginPage.login('wrong', 'wrong');
      await loginPage.expectInvalidCredentials();
      await expect(loginPage.username).toBeVisible();
      await expect(loginPage.password).toBeVisible();
      await expect(loginPage.dashboardHeading).toHaveCount(0);
    });

    test('3.2 Valid username, wrong password @smoke', async ({ loginPage }) => {
      // 1. Enter valid username / wrong password; click Login
      await loginPage.login(ADMIN_USER, 'wrongpw');
      await loginPage.expectInvalidCredentials();
    });

    test('3.3 Wrong username, valid password @smoke', async ({ loginPage }) => {
      // 1. Enter wrong username / valid password; click Login
      await loginPage.login(`Not${ADMIN_USER}`, ADMIN_PASS);
      await loginPage.expectInvalidCredentials();
    });

    test('3.4 Password is case sensitive @smoke', async ({ loginPage }) => {
      // 1. Enter upper-cased password; press Enter
      await loginPage.fillCredentials(ADMIN_USER, ADMIN_PASS.toUpperCase());
      await loginPage.password.press('Enter');
      await loginPage.expectInvalidCredentials();
    });

    test('3.5 Username is case-insensitive, lowercase @smoke', async ({ loginPage }) => {
      // 1. Enter lowercase username; press Enter
      await loginPage.fillCredentials(ADMIN_USER.toLowerCase(), ADMIN_PASS);
      await loginPage.password.press('Enter');
      await loginPage.expectLoggedIn();
    });

    test('3.5 Username is case-insensitive, uppercase @smoke', async ({ loginPage }) => {
      // 2. Repeat in a fresh context with uppercase username
      await loginPage.fillCredentials(ADMIN_USER.toUpperCase(), ADMIN_PASS);
      await loginPage.password.press('Enter');
      await loginPage.expectLoggedIn();
    });

    test('3.6 Whitespace around username is not trimmed @smoke', async ({ loginPage }) => {
      // 1. Leading and trailing space in username; press Enter
      await loginPage.fillCredentials(` ${ADMIN_USER} `, ADMIN_PASS);
      await loginPage.password.press('Enter');
      await loginPage.expectInvalidCredentials();
    });

    test('3.6 Trailing space in password is not trimmed @smoke', async ({ loginPage }) => {
      // 2. Fresh context: trailing space in password; press Enter
      await loginPage.fillCredentials(ADMIN_USER, `${ADMIN_PASS} `);
      await loginPage.password.press('Enter');
      await loginPage.expectInvalidCredentials();
    });

    test('3.7 Special characters and injection-style input @smoke', async ({ page, loginPage }) => {
      // 1. Submit injection-style and long inputs
      let dialogSeen = false;
      page.on('dialog', async (dialog) => {
        dialogSeen = true;
        await dialog.dismiss();
      });
      const inputs = ["' OR '1'='1", '<script>alert(1)</script>', 'a'.repeat(200)];
      for (const value of inputs) {
        await loginPage.goto();
        await loginPage.login(value, value);
        await loginPage.expectInvalidCredentials();
      }
      expect(dialogSeen).toBe(false);
    });

    test('3.8 Repeated failed attempts then valid login @smoke', async ({ loginPage }) => {
      // 1. Submit wrong credentials 3 times
      for (let i = 0; i < 3; i++) {
        await loginPage.goto();
        await loginPage.login('wrong', 'wrong');
        await loginPage.expectInvalidCredentials();
      }

      // 2. Log in with valid credentials
      await loginPage.login();
      await loginPage.expectLoggedIn();
    });
  });

  test.describe('4. Required-Field Validation', () => {
    test('4.1 Both fields empty @smoke', async ({ loginPage }) => {
      // 1. Click Login with both fields empty
      await loginPage.loginButton.click();
      await loginPage.expectRequiredCount(2);
      await loginPage.expectOnLoginPage();
    });

    test('4.2 Username empty, password filled @smoke', async ({ loginPage }) => {
      // 1. Leave Username empty, fill Password; click Login
      await loginPage.password.fill(ADMIN_PASS);
      await loginPage.loginButton.click();
      await loginPage.expectRequiredCount(1);
      await loginPage.expectOnLoginPage();
    });

    test('4.3 Password empty, username filled @smoke', async ({ loginPage }) => {
      // 1. Fill Username, leave Password empty; click Login
      await loginPage.username.fill(ADMIN_USER);
      await loginPage.loginButton.click();
      await loginPage.expectRequiredCount(1);
      await loginPage.expectOnLoginPage();
    });

    test('4.4 Whitespace-only values treated as empty @smoke', async ({ loginPage }) => {
      // 1. Enter three spaces in both fields; click Login
      await loginPage.fillCredentials('   ', '   ');
      await loginPage.loginButton.click();
      await loginPage.expectRequiredCount(2);
      await loginPage.expectOnLoginPage();
    });

    test('4.5 Required message clears when field is filled @smoke', async ({ loginPage }) => {
      // 1. Click Login with empty fields, then type in Username
      await loginPage.loginButton.click();
      await loginPage.expectRequiredCount(2);
      await loginPage.username.fill(ADMIN_USER);
      await loginPage.expectRequiredCount(1);
    });
  });

  test.describe('5. Forgot Password', () => {
    test('5.1 Navigate to Reset Password page @smoke', async ({ page, loginPage }) => {
      // 1. Click 'Forgot your password?'
      await loginPage.openForgotPassword();
      await expect(page).toHaveURL(loginPage.url('/auth/requestPasswordResetCode'));
      await expect(page.getByText('Please enter your username to identify your account to reset your password')).toBeVisible();
      await expect(loginPage.resetUsername).toBeVisible();
      await expect(loginPage.resetCancelButton).toBeVisible();
      await expect(loginPage.resetSubmitButton).toBeVisible();
    });

    test('5.2 Reset Password required validation @smoke', async ({ page, loginPage }) => {
      // 1. Open reset page; submit with Username empty
      await loginPage.openForgotPassword();
      await loginPage.resetSubmitButton.click();
      await loginPage.expectRequiredCount(1);
      await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);

      // 2. Enter only spaces and submit
      await loginPage.resetUsername.fill('   ');
      await loginPage.resetSubmitButton.click();
      await loginPage.expectRequiredCount(1);
      await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);
    });

    test('5.3 Cancel returns to login page @smoke', async ({ loginPage }) => {
      // 1. Open reset page, type Username, click Cancel
      await loginPage.openForgotPassword();
      await loginPage.resetUsername.fill(ADMIN_USER);
      await loginPage.resetCancelButton.click();
      await loginPage.expectOnLoginPage();
      await expect(loginPage.username).toHaveValue('');
      await expect(loginPage.password).toHaveValue('');
    });

    test('5.4 Direct access to reset URL and browser Back @smoke', async ({ page, loginPage }) => {
      // 1. Navigate directly to the reset URL
      await page.goto(loginPage.url('/auth/requestPasswordResetCode'), { waitUntil: 'domcontentloaded' });
      await expect(loginPage.resetHeading).toBeVisible();

      // 2. Arrive via the link, then click browser Back
      await loginPage.goto();
      await loginPage.openForgotPassword();
      await page.goBack();
      await loginPage.expectOnLoginPage();
    });
  });

  test.describe('6. Protected Route Access', () => {
    test('6.1 Dashboard URL while logged out redirects to login @smoke', async ({ page, loginPage }) => {
      // 1. Navigate to the dashboard while logged out
      await page.goto(loginPage.url('/dashboard/index'), { waitUntil: 'domcontentloaded' });
      await loginPage.expectOnLoginPage();
      await expect(loginPage.dashboardHeading).toHaveCount(0);
    });

    test('6.2 Other module URLs while logged out redirect to login @smoke', async ({ page, loginPage }) => {
      // 1. Navigate in turn to several module URLs
      for (const path of ['/pim/viewPimModule', '/admin/viewAdminModule', '/leave/viewLeaveModule']) {
        await page.goto(loginPage.url(path), { waitUntil: 'domcontentloaded' });
        await loginPage.expectOnLoginPage();
      }
    });

    test('6.3 Session invalid after logout @smoke', async ({ page, loginPage }) => {
      // 1. Log in, log out, then navigate to the dashboard
      await loginPage.login();
      await loginPage.expectLoggedIn();
      await loginPage.logout();
      await loginPage.expectOnLoginPage();
      await page.goto(loginPage.url('/dashboard/index'), { waitUntil: 'domcontentloaded' });
      await loginPage.expectOnLoginPage();
    });
  });
});
