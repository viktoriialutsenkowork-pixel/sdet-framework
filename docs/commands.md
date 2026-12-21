# Command Cheat Sheet

All commands are for **PowerShell on Windows**, run from the project root (`sdet-framework/`) unless noted.
Grouped by topic, with the day each one was introduced.

---

## Checking installed tools _(Day 1)_

| Command         | What it does                       |
| --------------- | ---------------------------------- |
| `node -v`       | Show the installed Node.js version |
| `npm -v`        | Show the installed npm version     |
| `git --version` | Show the installed Git version     |

---

## Project setup _(Day 1)_

| Command                               | What it does                                                                   |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| `mkdir sdet-framework`                | Create the project folder                                                      |
| `cd sdet-framework`                   | Move into the project folder                                                   |
| `git init`                            | Start a Git repository in the current folder                                   |
| `npm init -y`                         | Create `package.json` with default values (`-y` = yes to all questions)        |
| `npm init playwright@latest`          | Install Playwright Test, browsers, config file and example tests (interactive) |
| `npm i -D typescript tsx @types/node` | Install dev dependencies: TypeScript compiler, `.ts` runner, Node.js types     |
| `npx tsc --init`                      | Create `tsconfig.json`                                                         |

**`npm` vs `npx`:** `npm` installs and manages packages and runs scripts from `package.json`. `npx` runs a package's command-line tool (for example `playwright` or `tsc`) from `node_modules` without installing it globally.

---

## npm scripts _(Day 1)_

Defined in the `"scripts"` section of `package.json`:

```json
"scripts": {
  "test": "playwright test",
  "test:ui": "playwright test --ui",
  "typecheck": "tsc --noEmit"
}
```

| Command             | What it does                                                                           |
| ------------------- | -------------------------------------------------------------------------------------- |
| `npm test`          | Run all tests in all configured browsers (`npm test` is a shortcut for `npm run test`) |
| `npm run test:ui`   | Open Playwright UI mode                                                                |
| `npm run typecheck` | Type-check all TypeScript files without producing output files                         |

**Always run `npm test` and `npm run typecheck` before submitting code for review.**

---

## Running Playwright tests _(Day 1)_

| Command                                                      | What it does                                                                                                               |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `npx playwright test`                                        | Run all tests in all browsers                                                                                              |
| `npx playwright test tests/todo.spec.ts`                     | Run one test file                                                                                                          |
| `npx playwright test tests/todo.spec.ts --project=chromium`  | Run one file in one browser only                                                                                           |
| `npx playwright test --headed`                               | Run with a visible browser window                                                                                          |
| `npx playwright test --ui`                                   | Open UI mode: time-travel, watch mode, locator picker                                                                      |
| `npx playwright show-report`                                 | Open the HTML report of the last run                                                                                       |
| `npx playwright codegen https://demo.playwright.dev/todomvc` | Open a browser that records your actions and suggests locators (for discovering locators, **not** for writing final tests) |

Options combine freely, for example:

```powershell
npx playwright test tests/todo.spec.ts --project=chromium --headed
```

### Selecting and repeating tests _(Day 2)_

| Command                                                                          | What it does                                                                 |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `npx playwright test -g "clears completed"`                                      | Run only tests whose name contains this text (`-g` = grep)                   |
| `npx playwright test --repeat-each=10`                                           | Run each test 10 times. A quick way to find flaky tests before they reach CI |
| `npx playwright test -g "shows 1 in the cart" --project=webkit --repeat-each=30` | Example: one test, one browser, 30 times                                     |

---

## Debugging _(Day 2)_

| Command                                                               | What it does                                                                                          |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `npx playwright test --trace on`                                      | Record a trace for every test in this run                                                             |
| `npx playwright test --trace retain-on-failure`                       | Record traces, but keep only those of failed tests. Best for catching rare flakes                     |
| `npx playwright show-trace <path-to-trace.zip>`                       | Open a trace file directly (traces are also linked from the HTML report and saved in `test-results/`) |
| `npx playwright test --debug`                                         | Open the Playwright Inspector and step through the test line by line                                  |
| `npx playwright test --headed` with `await page.pause();` in the test | Stop at that line and explore the live page. **Remove `page.pause()` before committing**              |
| `npx playwright codegen https://practicesoftwaretesting.com`          | Discover locators on any site                                                                         |

### Trace settings in `playwright.config.ts`

| Value                 | Records a trace                          |
| --------------------- | ---------------------------------------- |
| `'off'`               | never                                    |
| `'on'`                | for every test                           |
| `'on-first-retry'`    | only on the first retry of a failed test |
| `'on-all-retries'`    | on every retry                           |
| `'retain-on-failure'` | for every test, kept only if it fails    |

### How to read a trace

1. **Actions list:** find the first red step.
2. **Before/After snapshots:** what did the page look like at that moment?
3. **Call log:** what was Playwright waiting for, and for how long?
4. **Console and Network tabs:** did the app throw an error, or did an API call fail or take too long?

---

## Standard check routine before every submission _(Day 5)_

Run from the project folder (`npm run format` first: auto save doesn't run format-on-save):

```powershell
npm run format
npm run format:check *>&1 | Tee-Object scratch/last-format.txt
npm run lint *>&1 | Tee-Object scratch/last-lint.txt
npm run typecheck *>&1 | Tee-Object scratch/last-typecheck.txt
npx playwright test *>&1 | Tee-Object scratch/last-run.txt
npx playwright test --project=toolshop-chromium --repeat-each=10 *>&1 | Tee-Object scratch/last-repeat.txt
```

| Part              | Meaning                                                                         |
| ----------------- | ------------------------------------------------------------------------------- |
| `*>&1`            | include error messages in the output                                            |
| `Tee-Object file` | show the output in the terminal **and** save it to the file                     |
| `scratch/`        | ignored by Git; Claude reads the outputs and the code directly from the project |

Then say "done" instead of pasting code. (Run the stability check whenever page objects or waits changed.)

---

## Environment variables in PowerShell _(Day 6)_

| Command                          | What it does                                    |
| -------------------------------- | ----------------------------------------------- |
| `$env:CONSOLE_ERRORS = 'fail'`   | Set a variable for **this terminal only**       |
| `$env:CONSOLE_ERRORS`            | Show its value (prints nothing if it isn't set) |
| `Remove-Item Env:CONSOLE_ERRORS` | Remove it                                       |

Read in the config: `process.env.CONSOLE_ERRORS`.

**Console-error fail mode, safely:**

```powershell
$env:CONSOLE_ERRORS = 'fail'
npx playwright test --project=toolshop-chromium --reporter=list
Remove-Item Env:CONSOLE_ERRORS
```

`--reporter=list` prints results and exits; without it, failures start the HTML report server, and pressing **Ctrl+C** there also **cancels the remaining pasted lines** (the cleanup never runs). Check with `$env:CONSOLE_ERRORS` afterwards.

---

## Fixtures reference _(Day 6)_

| Kind          | Syntax                                                                | Created               |
| ------------- | --------------------------------------------------------------------- | --------------------- |
| Test-scoped   | `name: async ({ page }, use) => { ...; await use(value); ... }`       | per test that asks    |
| Worker-scoped | `name: [async ({}, use, workerInfo) => { ... }, { scope: 'worker' }]` | once per worker       |
| Option        | `name: ['default', { option: true }]`                                 | value from the config |
| Automatic     | `name: [async ({ page }, use) => { ... }, { auto: true }]`            | for every test        |

Tests import `test` and `expect` from the fixtures module, not from `@playwright/test`.

---

## Projects, tags and subsets _(Day 4)_

| Command                                                                   | What it does                                                                                                             |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npx playwright test --list`                                              | List the tests that would run, without running them. **Check it after every config change**                              |
| `npx playwright test --project=todo-chromium`                             | Run one project                                                                                                          |
| `npx playwright test --project=todo-chromium --project=toolshop-chromium` | Run several projects                                                                                                     |
| `npx playwright test --grep '@smoke'`                                     | Run only tests whose full title matches (tags, describe names, test names)                                               |
| `npx playwright test --grep-invert '@slow'`                               | Run everything **except** the matches                                                                                    |
| `npm run test:smoke`                                                      | Smoke tests, Chromium only (script: `playwright test --grep @smoke --project=toolshop-chromium --project=todo-chromium`) |

Tag a test: `test('name', { tag: '@smoke' }, async ({ page }) => { ... });`

### Quoting `@` on Windows

| Where                                   | `@smoke`                      | `'@smoke'`                                           |
| --------------------------------------- | ----------------------------- | ---------------------------------------------------- |
| PowerShell, typed directly              | ❌ `@` is special (splatting) | ✅                                                   |
| npm script (runs in cmd.exe on Windows) | ✅                            | ❌ quotes become part of the text → "No tests found" |
| bash (Linux, macOS, CI)                 | ✅                            | ✅                                                   |

**Always run an npm script itself to verify it.**

---

## UI authentication and reports _(Day 10)_

| Command                                                                | What it does                                                                 |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `npx playwright test --project=toolshop-setup --reporter=list`         | Run only the login setup (writes `playwright/.auth/*.json`)                  |
| `npx playwright test --project=toolshop-setup --repeat-each=3`         | Check whether a failure is consistent or occasional                          |
| `npx playwright test --project=toolshop-chromium --reporter=list,html` | Terminal list **and** a new HTML report (`list` alone writes none)           |
| `npx playwright show-trace <path>/trace.zip`                           | Open a trace (Network tab: pending or canceled requests)                     |
| `Test-Path playwright/.auth/customer.json`                             | Check the saved state exists (never open or paste it: it holds a live token) |
| `git check-ignore -v playwright/.auth/customer.json`                   | Prove the state file is ignored                                              |

**In the browser (DevTools → Console):** check a stored token's format without revealing it:

```js
const v = localStorage.getItem('auth-token');
[v.length, v.slice(0, 3), v.startsWith('"'), v.split('.').length];
```

**VS Code test panel:** tick the setup project too, or logged-in tests may load a stale state. After installing a package, if the editor shows type errors that `npm run lint` doesn't: **ESLint: Restart ESLint Server**.

---

## API tests and credentials _(Day 9)_

| Command                                                      | What it does                                                                           |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `npx playwright test --project=toolshop-api --reporter=list` | Run only the API tests (no browser)                                                    |
| `git check-ignore -v .env`                                   | Prove `.env` is ignored **before** creating it (prints the matching `.gitignore` line) |
| `npm install --save-dev dotenv`                              | Install the `.env` loader                                                              |

**`.env` setup:** `import dotenv from 'dotenv'; dotenv.config({ quiet: true });` at the top of `playwright.config.ts`. `.env` holds `TOOLSHOP_EMAIL=` and `TOOLSHOP_PASSWORD=` (no quotes, no spaces around `=`) and is never committed; `.env.example` lists the names without values and is committed. Real environment variables (CI secrets) win over the file.

**Each tool has its own ignore list:** `.gitignore` (Git), `globalIgnores([...])` in `eslint.config.mjs` (ESLint), `.prettierignore` (Prettier).

**Commit only the exercise's files:** `git add <file> <file>…`, never `git add .`; check `git status` first.

**Before pasting a log** into a chat or ticket: remove passwords, tokens and personal data.

---

## HTTP and API basics _(Day 8)_

| Part of a request | Example (Toolshop)                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Method            | `GET` read · `POST` create · `PUT` replace · `PATCH` change part · `DELETE` · `QUERY` read with a body (Toolshop uses it) |
| URL               | `/products?page=1` (path + query parameters; the base URL lives in config)                                                |
| Headers           | `Authorization: Bearer <token>`, `Content-Type: application/json`                                                         |
| Body              | JSON, for POST/PUT/PATCH/QUERY                                                                                            |

| Status                | Meaning                                                                |
| --------------------- | ---------------------------------------------------------------------- |
| `200` / `201` / `204` | OK · Created · success with empty body                                 |
| `400` / `422`         | bad request · validation failed                                        |
| `401`                 | not authenticated (wrong password; missing, invalid or expired token)  |
| `403`                 | authenticated but not allowed                                          |
| `404` / `409`         | not found · conflict (duplicate)                                       |
| `500` / `503`         | server crashed · unavailable (a 500 where you expected a 4xx is a bug) |

**Toolshop API:** base `https://api.practicesoftwaretesting.com`; docs (Swagger) at `/api/documentation`; login `POST /users/login` → `access_token` (expires in 300 s).

### More DevTools for API exploration _(Day 8)_

| Step                                    | How                                                                                           |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| Keep requests across page changes       | tick **Preserve log**                                                                         |
| See the request body (also for `QUERY`) | click the request → **Payload**                                                               |
| Check which token was sent              | request → **Headers** → Request Headers → `Authorization` (look at the value: `Bearer null`?) |
| Turn a request into code                | right-click → **Copy → Copy as fetch**                                                        |

Never copy a token from DevTools into a test (it expires), and never paste real tokens into shared docs.

---

## Config reference _(Day 4)_

| Setting                                                         | Level               | Default           |
| --------------------------------------------------------------- | ------------------- | ----------------- |
| `timeout`                                                       | top level / project | 30 s per test     |
| `expect: { timeout }`                                           | top level           | 5 s per assertion |
| `use.actionTimeout`                                             | `use`               | none              |
| `use.navigationTimeout`                                         | `use`               | none              |
| `workers`, `retries`, `reporter`, `fullyParallel`, `forbidOnly` | top level           | —                 |
| `baseURL`, `testIdAttribute`, `trace`, `screenshot`, `video`    | `use`               | —                 |

Per-file overrides: `test.use({ baseURL, testIdAttribute, ... })` for browser options; `test.describe.configure({ timeout })` for a slow file; `test.setTimeout(ms)` inside one test.

**URL resolution with `baseURL`:** `goto('/')` = site root; `goto('')` = the base itself; for apps under a path, end `baseURL` with `/`.

---

## Formatting with Prettier _(Day 4)_

| Command                                  | What it does                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `npm run format`                         | Format all files (`prettier --write .`)                                   |
| `npm run format:check`                   | Check formatting without changing anything; for CI (`prettier --check .`) |
| `npx prettier --find-config-path <file>` | Show which config file Prettier uses for a file                           |

Config: `.prettierrc.json`. VS Code: extension **Prettier - Code formatter**; team settings in `.vscode/settings.json`:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true
}
```

---

## Workers and parallelism _(Day 3)_

| Command or setting                 | What it does                                                                                                |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npx playwright test --workers=4`  | Run with 4 parallel workers for this run only (overrides the config)                                        |
| `workers: process.env.CI ? 1 : 4,` | In `playwright.config.ts`, at the top level of `defineConfig` (not inside `use`): 1 worker on CI, 4 locally |

Without a `workers` setting, Playwright picks a default based on CPU cores. Too many workers can overload the machine and make correct tests time out. Watch CPU in Task Manager (`Ctrl+Shift+Esc`) while tuning.

---

## Linting with ESLint _(Day 3)_

| Command                                                                               | What it does                                                    |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `npm install --save-dev eslint @eslint/js typescript-eslint eslint-plugin-playwright` | Install ESLint, typed TypeScript rules and Playwright rules     |
| `npm run lint`                                                                        | Run ESLint on the project (script: `"lint": "eslint ."`)        |
| `npx eslint . --fix`                                                                  | Auto-fix what ESLint can fix. **Always review what it changed** |

Config file: `eslint.config.mjs` in the project root. VS Code extension: **ESLint** (publisher: Microsoft) shows findings as underlines.

**Before every submission now:** `npm run lint`, `npm run typecheck`, `npx playwright test`.

---

## Package versions _(Day 3)_

| Command                               | What it does                                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `npm install --save-dev typescript@6` | Install a specific major version (here: TypeScript 6, because typescript-eslint doesn't support 7 yet) |
| `npx tsc -v`                          | Show the installed TypeScript version                                                                  |

**Peer dependency conflict (`ERESOLVE`):** a package needs a version range of another package that you don't have. Read the error, fix the version. **Don't use `--force` or `--legacy-peer-deps`**: they skip the check and usually lead to a crash later.

---

## Running TypeScript files _(Day 2)_

| Command                   | What it does                                          |
| ------------------------- | ----------------------------------------------------- |
| `npx tsx scratch/sort.ts` | Run a TypeScript file directly, for quick experiments |
| `npm i -D tsx`            | Install `tsx` if it's missing                         |

Keep experiments in a `scratch/` folder and add `scratch/` to `.gitignore`. Add `export {};` at the top of each scratch file, so files don't share one global scope and names like `main` can repeat _(Day 3)_.

### Browser DevTools for network debugging _(Day 3)_

| Step                               | How                                                    |
| ---------------------------------- | ------------------------------------------------------ |
| Open DevTools                      | `F12` → **Network** tab                                |
| Show only API calls                | click the **Fetch/XHR** filter                         |
| See only what your action triggers | click 🚫 to clear, then do the action                  |
| Find one request                   | type part of the URL (e.g. `search`) in the filter box |
| See what was sent and returned     | click the request → **Payload** and **Response** tabs  |
| Reproduce timing bugs by hand      | set **throttling** (e.g. "Slow 4G")                    |

---

## Common command mistakes _(Day 2)_

| Mistake             | Why it fails                                               | Correct             |
| ------------------- | ---------------------------------------------------------- | ------------------- |
| `npx run typecheck` | `npx` runs a package's tool; there is no tool called `run` | `npm run typecheck` |

---

## Git _(Day 1)_

### Everyday workflow

| Command                         | What it does                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `git status`                    | Show changed and new files. **Check before every commit**                          |
| `git add .`                     | Stage all changes in the current folder                                            |
| `git add PROGRESS.md`           | Stage one specific file                                                            |
| `git add -A`                    | Stage all changes, **including deleted files** _(Day 2)_                           |
| `git mv old/path new/path`      | Move or rename a file so Git keeps its history. Commit a move on its own _(Day 4)_ |
| `git rm path`                   | Delete a file and stage the deletion _(Day 4)_                                     |
| `git commit -m "type: message"` | Commit staged changes with a message                                               |
| `git push`                      | Upload commits to GitHub                                                           |
| `git log --oneline -3`          | Show the last 3 commits, one line each                                             |

### First-time connection to GitHub

| Command                                                             | What it does                                                    |
| ------------------------------------------------------------------- | --------------------------------------------------------------- |
| `git branch -M main`                                                | Rename the current branch to `main`                             |
| `git remote add origin https://github.com/<you>/sdet-framework.git` | Connect the local repo to GitHub                                |
| `git push -u origin main`                                           | First push; `-u` remembers the target, so later just `git push` |

### Fixing the last commit

| Command                               | What it does                                                                                                            |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `git commit --amend -m "new message"` | Replace the message of the most recent commit                                                                           |
| `git push --force-with-lease`         | Push a rewritten commit; only overwrites if nobody else pushed. **Only on your own branches, never on a shared `main`** |

### Commit message types (Conventional Commits)

| Type        | Use for                                 | Example                                      |
| ----------- | --------------------------------------- | -------------------------------------------- |
| `feat:`     | New functionality                       | `feat: add test user factory`                |
| `fix:`      | Bug fix                                 | `fix: make user emails unique`               |
| `test:`     | Adding or changing tests                | `test: add todo app tests`                   |
| `refactor:` | Restructuring without changing behavior | `refactor: clean up todo tests after review` |
| `docs:`     | Documentation only                      | `docs: day 1 progress`                       |
| `chore:`    | Setup, config, tooling                  | `chore: set up Playwright with TypeScript`   |

Format: lowercase, imperative ("add", not "added"), no full stop. One kind of change per commit.

---

## VS Code shortcuts _(Day 1)_

| Shortcut                                         | What it does                                          |
| ------------------------------------------------ | ----------------------------------------------------- |
| ``Ctrl+` ``                                      | Open or close the integrated terminal                 |
| `Ctrl+Shift+X`                                   | Open the Extensions view                              |
| `Ctrl+Shift+P`                                   | Open the Command Palette                              |
| `Ctrl+Shift+V`                                   | Preview a Markdown file                               |
| `F12`                                            | Go to definition                                      |
| `Shift+F12`                                      | Find all references (who uses this method?) _(Day 5)_ |
| `Ctrl+Shift+P` → "TypeScript: Restart TS Server" | Fix stale red underlines in the editor _(Day 5)_      |
| `Ctrl+.`                                         | Show quick fixes for an error                         |
