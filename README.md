# Playwright JS Framework

A JavaScript (ESM) test automation framework on `@playwright/test`, with the Page Object Model, custom fixtures, config per environment, and UI + API tests.

Targets: the [OrangeHRM demo](https://opensource-demo.orangehrmlive.com) for the UI and [jsonplaceholder](https://jsonplaceholder.typicode.com) for the API.

## Setup

```bash
npm install
npx playwright install      # first time only
cp .env.example .env        # set ADMIN_USER / ADMIN_PASS
```

## Run

| Command | What it runs |
| --- | --- |
| `npm test` | Chromium UI + API |
| `npm run test:ui` | UI tests on Chromium |
| `npm run test:login` | OrangeHRM login tests (`tests/login.spec.js`) |
| `npm run test:api` | API tests only |
| `npm run test:smoke` / `test:regression` | Tests tagged `@smoke` / `@regression` |
| `npm run test:cross-browser` | UI tests on Chromium, Firefox and WebKit |
| `npm run test:headed` / `test:debug` | With a visible browser / with the inspector |
| `npm run report` | Opens the last HTML report |

Pick an environment with `TEST_ENV=staging npm test`.

## Layout

```
config/env.js          Environment selection, URLs, credentials (.env aware)
playwright.config.js   Projects: chromium, firefox, webkit, api
fixtures/index.js      Extended `test`: loginPage, api
pages/                 Page objects (BasePage, LoginPage for OrangeHRM)
utils/                 ApiClient (status assertion + JSON) and helpers
tests/login.spec.js    OrangeHRM login tests
tests/api/             API specs
specs/                 Test plans written by the planner agent
```

## Conventions

- **Import `test`, `expect` and `env` from `fixtures/index.js`**, not from `@playwright/test`, so the page objects are available as fixtures.
- **Credentials** come from `.env` (`ADMIN_USER`, `ADMIN_PASS`) through `env.orangehrm.admin`. Never hard-code them.
- **Locators** live in page objects, not specs. Prefer `getByRole`, `getByPlaceholder` and `getByText`.
- **Tags:** add `@smoke` or `@regression` to test titles.
- **API:** `api.get/post/put/patch/delete` assert the status code (POST defaults to 201) and return `{ response, body }`. Pass `{ expectedStatus }` to expect a different code.
- **Artifacts:** traces, screenshots and videos are kept on failure. JUnit XML is written to `test-results/junit.xml` for CI.
- **The OrangeHRM demo is shared and slow,** so `tests/login.spec.js` sets longer timeouts.
