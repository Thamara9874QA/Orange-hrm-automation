# OrangeHRM Login Feature Test Plan

## Application Overview

Test plan for the login feature of the OrangeHRM OS 5.9 demo (https://opensource-demo.orangehrmlive.com/web/index.php/auth/login). Login page elements: heading "Login"; demo hint "Username : <ADMIN_USER>" / "Password : <ADMIN_PASS>"; textboxes "Username" and "Password" (type=password); button "Login"; "Forgot your password?" link; footer "OrangeHRM OS 5.9" and social links. Base path: https://opensource-demo.orangehrmlive.com/web/index.php. Observed behaviours: empty field -> "Required"; wrong credentials -> alert "Invalid credentials"; username is case-INsensitive (lower-cased username logs in), password is case-sensitive; whitespace-only input -> "Required"; leading/trailing spaces in username or trailing space in password -> "Invalid credentials" (no trimming); Forgot password goes to /auth/requestPasswordResetCode; Cancel returns to /auth/login. Environment notes: every scenario assumes a fresh, logged-out browser context (no cookies/storage; the seed fixture default authenticated=false). A logged-in session visiting /auth/login is redirected to /dashboard/index, so never reuse a logged-in context for logged-out scenarios. The "Invalid credentials" alert can remain visible after later validation errors until a successful login or page reload. The demo site is shared/public and may be slow or reset; use generous waits.

## Test Scenarios

### 1. 1. Login Page UI

**Seed:** `tests/login.spec.js`

#### 1.1. 1.1 Login page renders all expected elements

**File:** `tests/login/ui-elements.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Navigate to /web/index.php/auth/login.
    - expect: Page title is 'OrangeHRM'
    - expect: Heading 'Login' is visible
    - expect: Demo hint text 'Username : <ADMIN_USER>' and 'Password : <ADMIN_PASS>' is visible
    - expect: Textboxes labelled 'Username' and 'Password' are visible and empty
    - expect: Button 'Login' and link text 'Forgot your password?' are visible
    - expect: Footer shows 'OrangeHRM OS 5.9' and a link 'OrangeHRM, Inc'
  2. Check the four social links (LinkedIn, Facebook, Twitter, YouTube) href attributes.
    - expect: Hrefs point to linkedin.com/company/orangehrm, facebook.com/OrangeHRM, twitter.com/orangehrm and youtube.com/c/OrangeHRMInc

#### 1.2. 1.2 Password field masks input

**File:** `tests/login/password-masking.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Open login page and type '<ADMIN_PASS>' into Password.
    - expect: The Password input has attribute type='password'; characters are displayed masked
    - expect: The Username input has type 'text' and shows typed text in clear

### 2. 2. Successful Login and Logout

**Seed:** `tests/login.spec.js`

#### 2.1. 2.1 Login with valid credentials via Login button

**File:** `tests/login/valid-login.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Open login page. Enter Username '<ADMIN_USER>' and Password '<ADMIN_PASS>'.
    - expect: Values are accepted without validation messages
  2. Click 'Login'.
    - expect: URL becomes https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index
    - expect: Heading 'Dashboard' is visible
    - expect: Left menu shows Admin, PIM, Leave, Time, Recruitment, My Info, Performance, Dashboard, Directory, Maintenance, Claim, Buzz
    - expect: User dropdown (top right) is visible and no 'Invalid credentials' alert is shown

#### 2.2. 2.2 Login submitted with Enter key

**File:** `tests/login/keyboard-submit.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Fill Username '<ADMIN_USER>' and Password '<ADMIN_PASS>'; with focus in the Password field press Enter.
    - expect: Form is submitted and user lands on /web/index.php/dashboard/index with heading 'Dashboard'
  2. Separately (new fresh context), focus the Username field with both fields empty and press Enter.
    - expect: Both fields show 'Required'; URL remains /auth/login

#### 2.3. 2.3 Keyboard-only navigation (Tab order)

**File:** `tests/login/tab-order.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Open login page; Username is focused by default. Press Tab, type values, Tab again.
    - expect: Focus moves Username -> Password -> Login button (-> Forgot your password? where focusable)
    - expect: Pressing Enter/Space on the focused Login button submits the form

#### 2.4. 2.4 Logout returns to login page

**File:** `tests/login/logout.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Log in as <ADMIN_USER>/<ADMIN_PASS>.
    - expect: Dashboard is displayed
  2. Click the user dropdown in the top right.
    - expect: Menu shows exactly: About, Support, Change Password, Logout
  3. Click 'Logout'.
    - expect: URL becomes /web/index.php/auth/login and the Login form with empty fields is shown
  4. Click browser Back.
    - expect: User is NOT shown the dashboard; URL stays /auth/login
  5. Navigate directly to /web/index.php/pim/viewPimModule.
    - expect: Redirected to /web/index.php/auth/login

#### 2.5. 2.5 Session persists after page reload

**File:** `tests/login/session-reload.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Log in as <ADMIN_USER>/<ADMIN_PASS>.
    - expect: Dashboard displayed
  2. Reload the page (F5).
    - expect: URL remains /dashboard/index and 'Dashboard' heading is still displayed; no login form

#### 2.6. 2.6 Authenticated user visiting login URL is redirected to dashboard

**File:** `tests/login/login-while-authenticated.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Log in as <ADMIN_USER>/<ADMIN_PASS>, then navigate to /web/index.php/auth/login.
    - expect: Within a few seconds the app redirects to /web/index.php/dashboard/index; login form is not usable

### 3. 3. Invalid Credentials

**Seed:** `tests/login.spec.js`

#### 3.1. 3.1 Wrong username and wrong password

**File:** `tests/login/invalid-both.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter Username 'wrong' and Password 'wrong'; click Login.
    - expect: Alert 'Invalid credentials' is shown
    - expect: URL remains /web/index.php/auth/login
    - expect: Fields remain on page; no dashboard access

#### 3.2. 3.2 Valid username, wrong password

**File:** `tests/login/invalid-password.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter '<ADMIN_USER>' / 'wrongpw'; click Login.
    - expect: Alert 'Invalid credentials'; URL remains /auth/login

#### 3.3. 3.3 Wrong username, valid password

**File:** `tests/login/invalid-username.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter 'Not<ADMIN_USER>' / '<ADMIN_PASS>'; click Login.
    - expect: Alert 'Invalid credentials' (same message as 3.2, no hint which field is wrong)

#### 3.4. 3.4 Password is case sensitive

**File:** `tests/login/password-case.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter '<ADMIN_USER>' / '<ADMIN_PASS upper-cased>'; press Enter.
    - expect: Alert 'Invalid credentials'; stays on /auth/login

#### 3.5. 3.5 Username is case-insensitive (documented behaviour)

**File:** `tests/login/username-case.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter '<ADMIN_USER lower-cased>' (lowercase) / '<ADMIN_PASS>'; press Enter.
    - expect: Login succeeds and URL is /dashboard/index (observed behaviour; flag if product expectation differs)
  2. Repeat in a fresh context with '<ADMIN_USER upper-cased>' / '<ADMIN_PASS>'.
    - expect: Login succeeds and lands on dashboard

#### 3.6. 3.6 Leading/trailing whitespace is not trimmed

**File:** `tests/login/whitespace.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter Username ' <ADMIN_USER> ' (leading and trailing space) and '<ADMIN_PASS>'; press Enter.
    - expect: Alert 'Invalid credentials'; stays on /auth/login
  2. Fresh context: Enter '<ADMIN_USER>' and '<ADMIN_PASS> ' (trailing space); press Enter.
    - expect: Alert 'Invalid credentials'

#### 3.7. 3.7 Special characters and injection-style input

**File:** `tests/login/special-chars.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter Username "' OR '1'='1" and Password "' OR '1'='1"; click Login. Repeat with '<script>alert(1)</script>' in both fields and with a 200-character string.
    - expect: Alert 'Invalid credentials' each time; no JavaScript dialog; no server error page; URL remains /auth/login

#### 3.8. 3.8 Repeated failed attempts then valid login

**File:** `tests/login/retry-after-failure.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Submit wrong credentials 3 times ('wrong'/'wrong').
    - expect: 'Invalid credentials' each time; no lockout message
  2. Enter <ADMIN_USER>/<ADMIN_PASS> and click Login.
    - expect: Login succeeds and dashboard is shown

### 4. 4. Required-Field Validation

**Seed:** `tests/login.spec.js`

#### 4.1. 4.1 Both fields empty

**File:** `tests/login/required-both.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Click 'Login' with both fields empty.
    - expect: Text 'Required' is shown under Username and under Password (two 'Required' messages)
    - expect: Fields are highlighted red; URL remains /auth/login; no network login request leads to dashboard

#### 4.2. 4.2 Username empty, password filled

**File:** `tests/login/required-username.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Leave Username empty, enter '<ADMIN_PASS>' as Password; click Login.
    - expect: Exactly one 'Required' message under Username; none under Password; stays on /auth/login

#### 4.3. 4.3 Password empty, username filled

**File:** `tests/login/required-password.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter '<ADMIN_USER>' as Username, leave Password empty; click Login.
    - expect: Exactly one 'Required' message under Password; none under Username; stays on /auth/login

#### 4.4. 4.4 Whitespace-only values treated as empty

**File:** `tests/login/required-whitespace.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Enter three spaces in Username and Password; click Login.
    - expect: 'Required' shown under both fields; stays on /auth/login

#### 4.5. 4.5 Required message clears when field is filled

**File:** `tests/login/required-clears.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Click Login with empty fields, then type '<ADMIN_USER>' in Username.
    - expect: 'Required' under Username disappears; Password 'Required' remains until text is entered

### 5. 5. Forgot Password

**Seed:** `tests/login.spec.js`

#### 5.1. 5.1 Navigate to Reset Password page

**File:** `tests/login/forgot-password-nav.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Click 'Forgot your password?'.
    - expect: URL becomes /web/index.php/auth/requestPasswordResetCode
    - expect: Heading 'Reset Password' with text 'Please enter your username to identify your account to reset your password'
    - expect: A 'Username' textbox, a 'Cancel' button and a 'Reset Password' button are shown

#### 5.2. 5.2 Reset Password required validation

**File:** `tests/login/forgot-password-required.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Go to Reset Password page; click 'Reset Password' with Username empty.
    - expect: 'Required' shown under Username; URL remains /auth/requestPasswordResetCode; no confirmation page
  2. Enter only spaces and click 'Reset Password'.
    - expect: 'Required' shown (or equivalent validation); request not accepted

#### 5.3. 5.3 Cancel returns to login page

**File:** `tests/login/forgot-password-cancel.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Go to Reset Password page, type '<ADMIN_USER>' in Username, click 'Cancel'.
    - expect: URL becomes /web/index.php/auth/login and the Login form is shown with empty fields

#### 5.4. 5.4 Direct access to reset URL and browser Back

**File:** `tests/login/forgot-password-direct.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Navigate directly to /web/index.php/auth/requestPasswordResetCode.
    - expect: Reset Password page renders without requiring login
  2. Click browser Back from the reset page (after arriving via the link).
    - expect: Returns to /auth/login

#### 5.5. 5.5 Submit reset request (execute at most once, optional)

**File:** `tests/login/forgot-password-submit.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Go to Reset Password page, enter a non-existent username such as 'nouser_qa_test' and click 'Reset Password' (avoid using the admin username on the shared demo).
    - expect: Record the actual response (confirmation page or error); do not repeat the submission. Mark test as informational

### 6. 6. Protected Route Access

**Seed:** `tests/login.spec.js`

#### 6.1. 6.1 Dashboard URL while logged out redirects to login

**File:** `tests/login/protected-dashboard.spec.js`

**Steps:**
  1. Starting state: fresh, logged out (no cookies). Navigate to /web/index.php/dashboard/index.
    - expect: Redirected to /web/index.php/auth/login; login form shown; no dashboard data visible

#### 6.2. 6.2 Other module URLs while logged out redirect to login

**File:** `tests/login/protected-modules.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Navigate in turn to /web/index.php/pim/viewPimModule, /web/index.php/admin/viewAdminModule and /web/index.php/leave/viewLeaveModule.
    - expect: Each request ends on /web/index.php/auth/login

#### 6.3. 6.3 Session invalid after logout (cleared cookies)

**File:** `tests/login/protected-after-logout.spec.js`

**Steps:**
  1. Starting state: fresh, logged out. Log in, log out, then navigate to /web/index.php/dashboard/index.
    - expect: Redirected to /auth/login
