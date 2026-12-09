# Allure 3 setup: summary

## Concept

Allure is a test report tool. Its main value is on CI: it keeps history across runs and shows trends, flaky tests and the history of each test. The Playwright HTML report only sees one run. Locally, Playwright's own report and trace viewer are usually better for debugging.

Allure works in two stages, with three folders:

1. **Collect.** During the test run, the reporter `allure-playwright` writes raw results (JSON files) to `allure-results/`.
2. **Generate.** After the run, the `allure` CLI reads `allure-results/` and builds an HTML report in `allure-report/`. If history is turned on, it also reads `allure-history/history.jsonl` and appends one line for the current run. This file is all the history Allure keeps.

On CI, every run starts on a clean machine. So `history.jsonl` must be saved somewhere between runs: here, in the `gh-pages` branch.

## Local

1. **Install as dev dependencies:** `npm install -D allure allure-playwright`. A project install means CI uses the same version. Always run Allure through npm scripts or `npx`: a global install (e.g. Homebrew Allure 2) can answer to a bare `allure` instead.
2. **Add the reporter** to `reporter` in `playwright.config.ts`: `['allure-playwright', { resultsDir: './allure-results' }]`.
3. **Create `allurerc.mjs` in the project root.** It is the config for the `allure` CLI (the reporter doesn't read it). It sets the report name (`name`), the results folder (`resultsDir`), the report folder (`output`) and the history file (`historyPath: './allure-history/history.jsonl'`). Keep the history file outside the report folder, because `--clean` deletes that folder. Start paths with `./`: a leading `/` points at the root of the disk.
4. **Add scripts** to `"scripts"` in `package.json`, and run them with `npm run <name>`:
    ```json
    "allure:generate": "allure generate --clean",
    "allure:open": "allure open"
    ```
    `generate` builds the report (`--clean` removes the old one first). `open` serves it in the browser. Folders come from `allurerc.mjs`. Scripts are needed because `allure` from `node_modules` is not on `PATH` in a plain terminal or CI step.
5. **Add `/allure-results/`, `/allure-report/` and `/allure-history/` to `.gitignore`.** They are all generated.
6. **Check history:** delete `allure-results` folder, run the tests, then `npm run allure:generate`. Repeat 2–3 times. After each generate, `history.jsonl` should have one more line.

## CI (`.github/workflows/playwright.yml`)

7. **Generate the report:** a step with `run: npm run allure:generate`. Then upload `allure-report/` with `actions/upload-artifact`. Add `if: ${{ !cancelled() }}` to both steps, so the report is built even when tests fail.
8. **Publish to the `gh-pages` branch** with `peaceiris/actions-gh-pages@v4` (`publish_dir: allure-report`, `github_token: ${{ secrets.GITHUB_TOKEN }}`). Run it only on push to `main` (`github.event_name == 'push'` in `if:`), so PRs don't overwrite the public report. A branch is used instead of the official Pages deployment because files in a branch survive between runs.
9. **Allow the job to push:** `permissions: contents: write` on the job. `GITHUB_TOKEN` is created per job and is read-only by default.
10. **Turn on Pages once, by hand:** In GitHub do: Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`.
11. **Save history with the report:** a step `run: cp allure-history/history.jsonl allure-report/` before publishing. The file then ends up in `gh-pages` for the next run.
12. **Restore history before generating:** use `actions/checkout` to checkout `history.jsonl` from branch `ref: gh-pages` to `path: allure-history/`. The file lands where `historyPath` expects it. Add this step only after the branch exists.
13. **Queue runs:** `concurrency` on the job, with `group: ${{ github.workflow }}-${{ github.ref }}` and `cancel-in-progress: false`. Otherwise two runs close together take the same history, and one overwrites the other.

## Pitfalls

- `simple-elf/allure-report-action` and many online examples are for Allure 2. They ignore `allurerc.mjs` and `history.jsonl`.
- `checkout`'s `filter` is not a file filter. Use `sparse-checkout`.
- `with:` belongs only to `uses:` steps. `run:` and `if:` are on the same level as `name:`.
