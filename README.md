# Playwright UI Tests: SauceDemo

[![Playwright Tests](https://github.com/yuriiyekovenko/playwright-ui-tests/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/yuriiyekovenko/playwright-ui-tests/actions/workflows/playwright.yml)

UI tests for [SauceDemo](https://www.saucedemo.com), a public demo web shop, written with Playwright and TypeScript.

**[Latest Allure report](https://yuriiyekovenko.github.io/playwright-ui-tests/)**: results of the last run on `main`, with history and trends across runs.

## What it covers

- Login and logout: valid user, locked-out user, invalid or empty credentials, access without login
- Inventory: item data, item details page, sorting, adding and removing items
- Cart: cart contents, badge, checkout button state
- Checkout: required fields, totals and tax, cancelling, recalculation after cart changes, PDF receipt content

## Approach

- **Page objects and components.** Pages are built from reusable components (for example, an item card or a cart list). A `PageManager` fixture gives tests access to all pages.
- **Independent expected values.** Subtotal, tax and total are calculated in test code (`utils/price.ts`), not read from the app under test.
- **Test data from the UI or Faker.** Item data is read from the page; customer data is generated. Nothing is hardcoded except credentials.
- **Known defects.** Tests for known bugs are marked with `test.fail` and an issue annotation. When a bug is fixed, the test starts failing as a reminder to remove the mark.
- **Assertions.** Simple locator checks stay in tests. An assertion moves into an `expect*` method of a page object when it is complex, depends on page format, groups several checks, or is repeated.

## Project structure

```
pages/      page objects and components
tests/      test specs
fixtures/   custom Playwright fixtures
utils/      price calculation, PDF parsing
types/      shared types
config/     environment variables
```

## Setup

```bash
npm ci
npx playwright install
```

Create a `.env` file:

```
BASE_URL=https://www.saucedemo.com
USERNAME=standard_user
LOCKED_OUT_USERNAME=locked_out_user
PASSWORD=secret_sauce
```

Set `TEST_ENV=<name>` to load `.env.<name>` instead.

## Run

```bash
npm test               # all browsers: Chromium, Firefox, WebKit
npm run test:ui        # Playwright UI mode
npm run test:headed
npm run typecheck
```

## Reports

- **Playwright HTML report**: `npm run test:report` after a run.
- **Allure report**: `npm run allure:generate`, then `npm run allure:open`. Configured in `allurerc.mjs`. Local history is kept in `allure-history/`.

## CI

GitHub Actions runs the tests on every push and pull request to `main`. Playwright and Allure reports are saved as build artifacts.

On push to `main`, the Allure report is also published to GitHub Pages. History is carried between runs: the workflow takes `history.jsonl` from the previous report on the `gh-pages` branch, generates the new report with it, and publishes both.

How the Allure setup works and why each step is needed: [docs/allure-setup.md](docs/allure-setup.md).
