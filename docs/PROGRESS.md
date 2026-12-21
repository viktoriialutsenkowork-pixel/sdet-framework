# Learning Progress

25-day plan (shortened: capstone removed, Day 25 = final mock interview): Playwright, TypeScript, Docker, CI/CD and AI-assisted testing.
Detailed interview answers: `interview-qa.md` · Commands: `commands.md` (all in `docs/`)

## Overview

| Day | Topic                                                                                    | Status  | Warm-up    | Interview                       |
| --- | ---------------------------------------------------------------------------------------- | ------- | ---------- | ------------------------------- |
| 1   | First Playwright tests                                                                   | ✅ Done | —          | 10/25                           |
| 2   | Debugging tools, locators on a real app, TypeScript types                                | ✅ Done | 21/25      | 17/30                           |
| 3   | Async JavaScript, network waits, ESLint                                                  | ✅ Done | 18/25      | 20/30                           |
| 4   | Playwright config, projects, modules, Prettier                                           | ✅ Done | 19/25      | 21/30                           |
| 5   | Page Object Model, components, assertion placement                                       | ✅ Done | 15/25      | 20/30                           |
| 6   | Custom fixtures: test, worker, option, automatic                                         | ✅ Done | 21/25      | 21/30                           |
| 7   | Week 1 recap, refactor, mock interview, retrospective                                    | ✅ Done | quiz 42/50 | mock interview (feedback below) |
| 8   | Test design: levels, risk-based selection, API exploration                               | ✅ Done | 21/25      | 19/25                           |
| 9   | API testing: request fixture, API clients, login fixture, negative and data-driven tests | ✅ Done | 16/25      | 15.5/25                         |
| 10  | Authentication for UI tests: setup project, storageState, API login, roles               | ✅ Done | 17.5/25    | 14.5/25                         |

## Open weak spots

- Interview stories: tell them as situation → evidence → cause → fix → result, with numbers and stakeholders
- TypeScript fundamentals: callbacks, closures, function types, generics → separate TypeScript tutor chat (45–60 min/day)
- Precise definitions in interviews ("fixtures run only for tests that ask for them", "worker fixtures share their value, not the browser")
- Interview answers: back each answer with your own code or a number
- Avoid absolutes ("always", "never") in design answers; say when the other option is fine
- Interview answers: precise mechanisms ("the listener only sees later responses", "`Promise.all` only waits"), numbers as evidence
- Senior questions: include "make it faster/better before cutting", enforcement, and trade-offs of each option
- Changing conditions: check the result for every possible input (`!== undefined` vs `=== true`)
- Verify commands where they really run (npm scripts use cmd.exe on Windows, not PowerShell)
- Code comments: state _why_, and only facts you've checked
- Debugging tools: remember all four (UI mode, `--debug`, `page.pause()`, trace viewer)
- Every interview answer needs "for example, in my project…" (Day 8 drill: right content, no examples)
- Old-state trap vs race condition: the trap is about _assertions_ that can already pass before the action (Day 8 warm-up)
- Mocking limits: `page.route()` only intercepts the browser's requests, not backend → provider calls
- 401 vs 403: 401 also covers a missing, invalid or expired token, not only a wrong login
- Predicting status codes: ask _who_ is asking (401/403), _what_ was sent (400/422) or _what_ was asked for (404) (Day 9: predicted 401 for an unknown product)
- Interview answers stay general: add one concrete detail from the project (Day 9 drill: "9 API tests in about 1 second", "tokens expire after 300 s")
- Fixture lifecycle: what runs before `use` (setup) vs after it (teardown) (Day 9 refresh)
- Idempotency: the word and how to test it (Day 9 warm-up)
- Token vs data isolation: separate tokens for one user still share that user's data (Day 9 warm-up)
- Personal data and secrets in logs: response bodies in failure messages, pasted terminal logs
- Incident stories fade fast: write situation → evidence → cause → fix down right after debugging (Day 10 drill: couldn't retell the stale-token incident)
- Short interview answers: say _how_ (setup project, dependencies, opt-in) and add one project detail
- Refused-access tests: prove the role precondition first, or a broken session gives a false pass

## Closed weak spots

- `waitForResponse` order: "the listener only sees responses after it starts" (explained correctly in the Day 7 mock interview)
- Day 4 config topics: URL resolution and the config-vs-test rule (Day 6 warm-up)
- `as const`: real use case found (shared read-only test data, Day 6)
- Investigating output that contradicts a prediction (Day 4: predicted `--list` counts, checked the smoke script by running it)
- `forEach` + `async`, missing `await` (Days 1–3)
- `async` functions run synchronously until the first `await` (Day 3)
- Array methods (`map`, `flatMap`, `filter`, `toSorted`) (Days 2–3)

## Process rules

- Run `npm run lint`, `npm run typecheck`, `npm run format:check` and `npx playwright test` before every submission, and include the output
- Check `--list` before running after any config change
- Run npm scripts themselves to verify them, not just the command in PowerShell
- Save outputs to `scratch/` with `Tee-Object` and `2>&1` (or `*>&1`); Claude reads code and outputs directly from the project folder. Auto save doesn't run format-on-save, so `npm run format` comes first
- One small task at a time; review, then ask before the next one
- New, complex TypeScript: read (annotated example) → complete (skeleton with TODOs) → write (later drill)
- Weekly rebuild drill on light days: rebuild one piece from memory in an empty scratch project, then compare
- Capstone (rebuild from scratch) removed from the plan: done later on my own, as a separate project
- Break each new assertion on purpose once, to prove it can fail
- No exercise scaffolding, skipped tests or `page.pause()` in committed code
- Test names describe behavior, not exercise numbers
- Commit at the end of each exercise or cycle; one kind of change per commit
- Planning exercises in a sheet go row by row: fill one row, review, then the next
- New code, step by step: one small piece per step ("create the class", "add the constructor"…), review, then the next
- Read all four saved outputs (test, lint, typecheck, format) before writing "done"; search for leftover `console.log`
- Add files to a commit by name, never `git add .`; commit right after each approval
- Before pasting a terminal log into a chat or ticket, remove passwords, tokens and personal data
- Every path starts with `/` (`'/users/login'`, `'/auth/login'`)
- Logged-in tests from the VS Code panel: tick the setup project too, or the saved state may be stale
- `--reporter=list` alone writes no HTML report; use `--reporter=list,html`

---

## Day 1 — First Playwright tests (16–17 Nov 2026)

### Done

- Playwright + TypeScript setup, scripts (`test`, `test:ui`, `typecheck`)
- `tests/todo.spec.ts`: add single todo, order of todos, delete, filters
- 3 review rounds → approved
- Interview drill

### Key learnings

- Every action and assertion needs `await`
- Locators are recipes, re-resolved on every use (no stale elements)
- Locator priority: role → label → placeholder → text → test ID → CSS/XPath
- Non-unique locators are fine for list assertions; scope them (`filter`) before acting
- `toHaveText([...])` checks count, order and text in one retrying assertion
- `filter({ hasText })` is a case-insensitive substring match → use `has` + `exact: true`
- Assert on the element that has the state (`toBeChecked` on the checkbox, not the row)
- Prefer user-visible state over CSS classes in assertions
- Helpers take `page` and hide the "how"; tests describe the "what"
- Guard assertions before acting make setup failures easy to spot

### Error lessons

- Missing `await`: the test ends while actions still run → "Test ended" / "page closed". The error doesn't point at the cause, and it can even pass by timing.
- Wrong expected text: the assertion retried for 5 s, then failed with the locator, call log and an `error-context.md` page snapshot → a good, debuggable failure.

### Review findings

- Tests without assertions, skipped tests left in the file, duplicated data
- Four assertions instead of one array assertion, misleading test name, `!` assertion
- Weak single-todo assertion, `toHaveClass` instead of user-visible state
- `toBeChecked()` on a `<li>` instead of the checkbox; submitted without running tests

### Scores

- Interview: 10/25 (waits 3 · locator vs handle 1 · getByRole 3 · forEach async 1 · senior 2)

---

## Day 2 — Debugging tools, locators on a real app, TypeScript types (17–22 Nov 2026)

### Done

- Debugging tools: UI mode, trace viewer, Inspector, `page.pause()`
- TodoMVC: clear completed test, data-driven filter tests, counter test, plain union `Filter` type
- Toolshop: search, category filter, add to cart, data-driven price sorting
- Helpers: `searchFor`, `expectOnlyProductsMatching`, `sortBy`, `getAllProductPrices`
- Deleted the generated `example.spec.ts`

### Key learnings

- Never fix a failure before the trace explains it
- Old-state trap: an assertion must not be able to pass against the page _before_ the action
- Read changing values inside `expect.poll`; a value read once goes stale
- Shape polled values for the failure message: return the problems, expect `[]`
- Click by what makes an element right (its name), not by position (`.first()`)
- Assert only on stable parts of text ("found for 'x'", not "products found")
- Union types catch typos at compile time; `as const` only when the values are also needed at runtime
- Data-driven tests: one generated test per case, unique names, a different behavior per case
- `forEach` discards return values (use `map`); `sort()` sorts as text and mutates (use a compare function and `toSorted()`)
- Prove stability with `--repeat-each`

### Debug reports

- **Clear completed:** test bug, not app bug — the test expected the wrong item to be removed
- **Cart test race 1:** clicked `.first()` before search results replaced the home page list → poll until only matching products are shown
- **Cart test race 2:** product page URL reached before its content loaded → wait for the level-1 product heading
- **Helper bug:** assumed plural "products found" → assert only on the stable part
- **WebKit freeze:** trace screencast stopped producing frames 40 ms before the click → environment issue, test unchanged
- **Rare search flake:** 1 in ~100 runs, not reproduced in 60 traced runs; suspected slow shared demo → traces now kept on failure (`retain-on-failure`)

### Review findings

- Assertions that couldn't fail (`expect.poll` without `await` or matcher)
- Old-state traps in several tests
- Hard-coded data from today's demo state (result count)
- Comments that didn't match the code
- Submissions without test output

### Scores

- Warm-up: 21/25
- Interview: 17/30 (CI investigation 4 · test ID vs role 3 · union types 3 · `as const` 2 · data-driven 3 · senior 2)

---

## Day 3 — Async JavaScript, network waits, ESLint (22–25 Nov 2026)

### Done

- Cycle 1 (scratch experiments): event loop predictions, sequential vs parallel timing, errors in async code
- Cycle 2: `searchFor` and `sortBy` wait for their API responses; `beforeEach` waits for the initial product load; `expectOkResponse` helper with a clear failure message
- Cycle 3: ESLint with typescript-eslint (typed) and eslint-plugin-playwright; `lint` script; VS Code extension
- Config: `workers: process.env.CI ? 1 : 4`; TypeScript pinned to 6 for typescript-eslint
- App bug found and reported (overlapping product requests)

### Key learnings

- Order of execution: synchronous code → microtasks (promise callbacks, code after `await`) → macrotasks (timers)
- An `async` function **starts immediately and runs synchronously until its first `await`**
- Without `await` you get the **promise**, not its value; a `try/catch` without `await` catches nothing
- `await` in sequence = sum of durations; `Promise.all` = longest one (622 ms vs 314 ms). `Promise.all` only **waits**; `await` inside its array makes it sequential
- `Promise.all` keeps input order and fails fast; `Promise.allSettled` waits for all (cleanup)
- Always `throw new Error(...)`, never a string: errors carry a stack trace; `as Error` checks nothing at runtime
- `waitForResponse`: start listening **before** the action, await after. The listener only sees later responses
- Predicate decides **which** response; assertion decides **whether it's good** (status in the predicate turns errors into timeouts)
- Compare URL paths (`new URL(url).pathname`), not full URLs, so tests survive environment changes
- A response wait and a UI assertion answer different questions; together a failure points to the right layer
- Too many workers can overload the machine: many timeouts at once = environment signal
- Peer dependency conflicts: read the version range; don't `--force`
- Type checker, linter, tests and review each catch different bugs; tools don't know what you meant

### Debug reports

- **Sort flake (1/150):** trace showed the initial `/products` response (352 ms) arriving 11 ms after the sort response and overwriting the sorted list. Same race explains Day 2's rare search flake. Fix: wait for the initial load in `beforeEach`; `sortBy` waits for its own response
- **Firefox timeouts (4/150, same 30 s window):** API responded in 50–80 ms, but page creation took 3–14 s and the app's JS 11–16 s → machine overloaded by 11 workers. Fix: 4 workers → 150/150 green, only ~20 s slower
- **Exercise 2.2:** listener moved after the click still passed, because the demo's 200–300 ms responses hid the race. It would fail in a faster environment

### Bug report (app)

- **Title:** Product list shows unsorted results when sorting while the page is still loading
- **Steps:** throttle network ("Slow 4G"), open home page, select "Price (High - Low)" before products appear
- **Expected:** sorted by price high to low · **Actual:** default unsorted list
- **Cause:** overlapping `QUERY /products` requests; the older initial-load response arrives last and overwrites the sorted list; the app doesn't ignore or cancel outdated requests
- **Impact:** wrong results on slow connections; also affects search · **Frequency:** ~1/150 automated runs; reliable with throttling

### Lint decisions

- `no-unsafe-member-access` on `postDataJSON()?.sort` → kept the rule; check the raw body for `"sort"` instead
- `expect-expect` → `assertFunctionPatterns: ['^assert.*', '^verify.*', '^expect.*']`, raised to error
- `no-wait-for-timeout`, `no-page-pause` → raised from warning to error
- `no-conditional-in-test` doesn't look inside nested functions (poll callback)

### Review findings

- `await` inside the `Promise.all` array made it sequential
- `return new Error(...).message` instead of `throw`; then `throw new Error(...).message` (a string)
- Status check inside the `waitForResponse` predicate
- `includes('"sort"') !== undefined` — always true; tools didn't catch it
- Reporting output that contradicted predictions or labels without investigating

### Warm-up corrections

- Four debugging tools: UI mode, `--debug` / Inspector, `page.pause()`, trace viewer
- `sort()` without a compare function compares as strings, even for numbers → `sort((a, b) => a - b)`; the non-mutating version is `toSorted()`

### Scores

- Warm-up: 18/25 (debug tools 2 · old-state trap 3 · read inside poll 5 · `.first()` after search 4 · sort 2)
- Interview: 20/30 (await 3 · all vs allSettled 4 · waitForResponse order 3 · network vs UI 3 · linter vs types 4 · senior 3)

---

## Day 4 — Playwright config, projects, modules, Prettier (25–28 Nov 2026)

### Done

- Annotated `playwright.config.ts` with _why_ comments (workers, retries, trace)
- `actionTimeout: 10_000`, `navigationTimeout: 15_000`
- Tests moved into per-app folders (`tests/todo/`, `tests/toolshop/`) with `git mv`
- Six explicit projects (app × browser), URLs in constants (`TODO_URL`, `TOOLSHOP_URL`); `baseURL` and `testIdAttribute` moved out of test files
- `@smoke` tag on one test per app; `test:smoke` script (2 tests, Chromium only: ~1.5 s vs ~24 s for the full suite)
- Toolshop helpers moved to `src/toolshop/helpers.ts` (framework code separate from tests); `openHomePage` helper; `expectOkResponse` kept private
- ESLint Playwright rules extended to `src/**`
- Prettier (`.prettierrc.json`), format on save in VS Code via committed `.vscode/settings.json` and `extensions.json`
- `PROGRESS.md` moved into `docs/`

### Key learnings

- Rule: if it changes between environments, machines or apps → config; _what to check_ → test
- Config levels: runner options (top level) vs browser options (`use`); specific beats general: top-level `use` → project `use` → `test.use()` → single call
- Four timeouts: test (30 s), expect (5 s per assertion), action and navigation (no limit by default → wait until the test timeout). An action timeout makes failures early and specific
- Navigation timeout covers `goto`, `reload`, `goBack`, `goForward`, `waitForURL`; a click that navigates is an action
- `timeout` is not a `test.use` option; per file use `test.describe.configure({ timeout })`, per test `test.setTimeout()`
- Retries: on in CI (reported as _flaky_, traces kept), off locally (see every failure)
- Trace already contains screenshots; separate screenshots/video add little when traces are on
- URL resolution: `'/'` = site root; `''` = the base itself; `baseURL` for apps under a path needs a trailing slash
- Projects: browsers, apps, environments, devices, setup projects. Every file runs once per project that includes it
- `--list` checks what would run without running it; `--grep` / `--grep-invert` match the full title (tags, describe names)
- PowerShell treats `@` as special → quote `'@smoke'`; npm scripts run in cmd.exe on Windows → **no** single quotes there
- Modules: export only what other files use; Playwright runs only `*.spec.ts` / `*.test.ts`; safety checks (ESLint, tsconfig) must cover wherever code moves
- Prettier = how code looks; ESLint = whether it's correct; format on save + `format:check` in CI
- Multiple errors from one failure: find the cause (wrong locator in the click), the rest are consequences (the un-awaited response listener)

### Review findings

- `fullyParallel` comment described the opposite behavior
- Comment claimed "memory at 100%" without evidence
- `goto('/')` with a path-based `baseURL` opened the site root (404)
- npm script with `'@smoke'` → "No tests found" in cmd.exe
- Duplicate `PROGRESS.md` files; same URL repeated in three projects
- Bonus answer reasoned from environment instability instead of browser-specific bugs

### Scores

- Warm-up: 19/25 (await without caller 3 · Promise.all with await 4 · status in predicate 3 · many timeouts at once 4 · linter vs neither 5)
- Interview: 21/30 (config vs test 3 · timeouts 4 · projects 3 · retries 4 · modules 4 · senior 3)

---

## Day 5 — Page Object Model, components, assertion placement (28–29 Nov 2026)

### Done

- `src/todo/todo-page.ts`: `TodoPage` (locators as readonly fields incl. parameterized arrow-function fields; actions as methods)
- `src/toolshop/home-page.ts` and `product-page.ts`: `HomePage` (`goto`, `searchFor`, `selectCategory`, `sortBy`, `openProduct`, `getProductPrices`) and `ProductPage` (`addToCart`, `waitUntilLoaded`)
- `src/toolshop/components/header.ts`: `Header` component, composed into both pages; finds its own root (`new Header(page)`)
- `src/toolshop/utils.ts`: `expectOkResponse`, `parsePrice`; `src/toolshop/assertions.ts`: `expectOnlyProductsMatching` (takes `HomePage`); `helpers.ts` removed
- Tests contain no locators, waits or response handling; 39/39 green, Toolshop 50/50 with `--repeat-each=10`
- Workflow: Claude reads code and `scratch/` outputs directly from the project folder

### Key learnings

- TypeScript classes vs Java: public by default; always `this.`; `readonly`; `private` is compile-time only (`#field` is runtime-private); parameter properties (`constructor(private readonly page: Page)`)
- Assign locators in the constructor body (field initializers can't use parameter properties reliably)
- Losing `this`: a method taken out of its object (`const add = obj.addTodos`) runs with `this` undefined; arrow-function fields keep `this`; `@typescript-eslint/unbound-method` warns about it
- Structural typing: any object with the right shape fits an interface; `implements` gives earlier errors and documents intent; easy fakes
- Convention (documented at the top of each class): locators, fixed and parameterized, are readonly fields; actions are methods. Consistency matters more than which convention
- Method names state user intent (`searchFor`, `openProduct`), not clicks; a method name is a promise to every caller (`completeTodo` uses `check()`, not `click()`)
- Parameterized locators take domain values (titles, names), not internal locators
- Page objects own readiness waits (initial load, search response, `waitUntilLoaded`), so tests can't forget them; constructors never navigate
- Readiness wait ("can I continue?") vs verification ("does the app behave correctly?"): waits live in page objects; verifications in tests, complex/reused ones in an assertions module
- Returning the next page object (Style A): the method can wait for the new page; costs coupling, so each page owns its own readiness check
- Query methods (`getProductPrices`) live in page objects; the test calls them inside `expect.poll`; data parsing stays a plain function
- Components: scoped to a root locator; composition over deep inheritance; a component that exists once per page can find its own root
- Chaining searches inside **all** matches of the parent; strictness applies only to the final element, so an ambiguous root can hide
- Spec files never export anything

### Review findings

- `openFirstProduct` clicked `.first()` regardless of name (hidden precondition) → `openProduct(name)` clicks by name
- `HomePage` knew `ProductPage`'s URL and heading → `ProductPage.waitUntilLoaded`
- `completeTodo` used `click()` (toggles) → `check()`
- `deleteTodoButton(rowLocator)` took an internal locator → takes the title
- Header root `getByRole('navigation')` matched several elements → filtered by the Home link
- Same header root repeated in every page → `Header` finds its own root
- Outputs in `scratch/` were from an earlier run; submissions missing outputs

### Scores

- Warm-up: 15/25 (config rule 2 · URL resolution 3 · npm quoting 3 · grep vs project 4 · moved helpers check 3)
- Interview: 20/30 (POM pros/cons 3 · assertions 4 · components 4 · return next page 3 · composition 3 · senior 3)

---

## Day 6 — Custom fixtures (30 Nov – 1 Dec 2026)

### Done

- `src/toolshop/fixtures.ts`: `homePage` (creates and navigates, waits for initial load), automatic `consoleErrors`, option `consoleErrorMode`
- `src/todo/fixtures.ts`: `todoPage`, and `todoPageWithItems` (builds on `todoPage`, verifies its own contract before `use`)
- `src/todo/test-data.ts`: shared, read-only `TODO_ITEMS` (`as const`); `addTodos(items: readonly string[])`
- Spec files import `test`/`expect` from the fixtures modules; no `let`, no page-object `beforeEach`, no `page` in tests
- `playwright.config.ts`: `defineConfig<ToolshopOptions>`, `consoleErrorMode` per Toolshop project from `CONSOLE_ERRORS` env variable
- Found: Toolshop logs 3 console errors on every page load for guests (two 401s from `/users/me`, one app log from a hashed bundle file)

### Key learnings

- A fixture is something a test asks for by name; created on demand, torn down after; dependency injection
- `await use(value)`: hands the value to the test and waits until it has finished; everything after is teardown, which runs even when the test fails
- Fixtures can build on fixtures (`todoPageWithItems` → `todoPage` → `page`); teardown in reverse order
- Fixtures for entry points, setup/cleanup and shared resources; pages reached during a test come from navigation methods, not fixtures
- Fixture contract comment: what state does the test get?
- Precondition vs behavior under test: hide adding items in a fixture only when adding isn't what the test verifies
- A fixture verifying its own contract is a readiness check: failures show as setup failures, not in the middle of a test
- Cleanup matters for server-side data; browser data disappears with each fresh context
- Automatic fixtures (`{ auto: true }`) run for every test; keep few, document them loudly
- Worker-scoped fixtures (`{ scope: 'worker' }`): once per worker, for expensive read-only setup; can't use `page`; shared mutable state causes order-dependent flakes. Hybrid: worker-scoped user + test-scoped cart reset
- Option fixtures (`['default', { option: true }]`) are set per project in the config; `baseURL` and `testIdAttribute` are built-in options; `defineConfig<Options>` types them
- Before writing a fixture, check whether a config setting already does it (`navigationTimeout`)
- `this` is decided at call time: whatever stands before the dot; detached methods lose it; arrow functions keep it
- Console noise: report-only first, then a precise allow-list (by source URL, not by text), then fail on anything new; hashed bundle names make allow-lists fragile
- PowerShell: `$env:VAR = 'x'` lives only in that terminal; Ctrl+C cancels the remaining pasted lines

### Decisions

- `homePage` and `todoPage` navigate (every test starts there)
- `consoleErrors`: report-only by default; `CONSOLE_ERRORS=fail` turns on failing; not tied to `CI` because of the known 401s
- Delete test uses three items: also checks the remaining todos stay in order

### Review findings

- Prediction "search-related errors" didn't fit: not every test searches → find what all failing tests share
- Comments contradicted code after the mode was added
- Leftover `CONSOLE_ERRORS=fail` after Ctrl+C on the report server

### Scores

- Warm-up: 21/25 (readiness vs verification 5 · next page object 4 · `this` 3 · config rule 4 · URL resolution 5)
- Interview: 21/30 (fixtures vs beforeEach 3 · use/teardown 4 · test vs worker 3 · options 4 · automatic 4 · senior 3)

---

## Day 7 — Week 1 recap, refactor, mock interview (1 Dec 2026)

### Done

- Mixed review quiz (Days 1–6): 42/50
- Refactor A: `expectPricesSorted(homePage, direction)` moved to `assertions.ts`; all Toolshop tests are free of logic
- Mock interview (8 questions, with follow-ups) and Week 1 retrospective

### Quiz notes

- `waitForResponse` order answered as "the click is too fast" for the third time → mechanism: the listener only sees responses after it starts; speed only decides whether the bug shows
- Use real examples (`includes('"sort"') !== undefined`), and say _why_ read-only shared data matters

### Mock interview feedback

- **Framework walkthrough:** good layers; open with a one-sentence summary, then layers, then why; add numbers; be ready to defend custom element wrappers
- **Assertions in action classes:** strong, pragmatic trade-off with a migration path; add readiness vs hidden verification
- **Flaky editor story:** good, but tell it as situation → evidence → cause → fix → result; name the evidence (trace) and the one cause
- **Listener order:** 5/5, exact mechanism under pressure
- **Proving the fix:** repeated runs, daily reports, Jira; add before/after flaky rate
- **Test data:** test-scoped data with teardown, nightly cleanup on a dedicated environment; on shared envs add unique naming/tagging
- **90-day plan:** good instincts (quarantine, triage, smoke coverage, audit); add: talk to developers first, baseline metrics, classify failures, quarantine with owner and deadline, 30/60/90 timeline, success criteria
- **Top 3 to practice:** story structure, numbers, stakeholders. Prepare 2–3 questions for the interviewer

### Retrospective

- Went well: a small but powerful framework already built
- Hard: complex TypeScript code
- Change: risk of forgetting → weekly rebuild drills, mixed warm-ups, and a final rebuild-from-scratch capstone

---

## Day 8 — Test design: levels, risk-based selection, API exploration (2–7 Dec 2026)

### Done

- Cycle 1: classified 8 Toolshop checks by level (API / UI / both) and decided which current UI tests to keep or shrink
- Cycle 2: explored the checkout by hand; risk register (11 risks: 4 × P1, 4 × P2, 3 × P3) and a test plan for the 8 P1/P2 risks, in the Sheets artifact "Toolshop Checkout Risk Register" (rows 5–7 by me with reviews, rows 8–12 filled in by Claude as a reference with WHY notes)
- Cycle 3: watched Toolshop's real API in DevTools (sheet "Toolshop API Exploration")
- Interview drill: 4 test-design questions + bonus

### Key learnings

- Each level answers a different question: unit = logic, API = backend via its real interface, UI = wiring. Test at the lowest level that catches the bug
- Test pyramid vs ice-cream cone; the "trophy" debate. "Both levels" as a default drifts toward the cone
- One UI test per **distinct UI behavior** (results shown, "no results" state, combined filters), not one per feature; count up for risky flows
- Risk = likelihood × impact → P1/P2/P3. **Priority sets depth, not existence**: P3 still gets a smoke check, often covered by flows we already test
- An all-P1 list prioritizes nothing; a workaround lowers impact; findings you already saw are known defects (bug reports), not just risks
- Techniques: equivalence partitioning (one representative per class; pick one that can't pass by coincidence, e.g. qty 3 with a decimal price), boundary values (each side of each limit: 99/100, 1/0, Hammer 1/2), decision tables (combinations: payment method × valid/invalid), state transitions (order of steps: validate → change → confirm; submit → reload)
- The **oracle**: where the expected value comes from. A UI test that compares with the API is still a UI test. Live API value vs value computed from test data: be deliberate
- Verify side effects through the API ("exactly 1 order exists"), never through a success message alone
- **Idempotency**: repeating a request has the same effect as doing it once. Send duplicates **in parallel** (`Promise.all`) to simulate the real race
- **Failure simulation**: `page.route()` fakes the browser's requests (500, timeout, slow response). Backend → provider calls need a stub provider in the test environment: testability is a requirement, raised early
- Client-side validation is UX; server-side validation is security (anyone can skip the browser)
- A test plan: scope, out of scope (with reasons), risks, levels, cases, exit criteria (measurable)
- HTTP: method, URL (+ query), headers, body; status codes 2xx/4xx/5xx; 401 = not authenticated, 403 = authenticated but not allowed; a 500 where you expected a 4xx is a bug
- Toolshop uses the newer **`QUERY`** method for reads (like GET, but with a body): check the Payload tab
- The frontend may send `Authorization` on every request, so the browser can't tell which endpoints require a token → negative auth tests
- Tokens expire (Toolshop: 300 s) → log in in code, never copy a token from DevTools; never paste real tokens into shared docs

### Exploration findings (checkout)

- Likely bugs: Thor Hammer limit message shown but not enforced; credit card "Unknown error" that stays after switching method; cart badge still shows items after the order is confirmed
- UX/accessibility: disabled buttons without explanation, required "State" not marked, placeholders instead of labels (affects locators: `getByPlaceholder` instead of `getByLabel`)
- Question for the product owner: guest checkout with an email that already has an account

### API exploration (Exercise 3.1)

| Action          | Method | Path                                  | Status                                                |
| --------------- | ------ | ------------------------------------- | ----------------------------------------------------- |
| Home page       | QUERY  | `/products`                           | 200                                                   |
| Search "hammer" | QUERY  | `/products/search` (term in the body) | 200                                                   |
| Wrong login     | POST   | `/users/login`                        | 401                                                   |
| Correct login   | POST   | `/users/login`                        | 200 (`access_token`, `token_type`, `expires_in: 300`) |
| Add to cart     | POST   | `/carts/{id}`                         | 200 (updates an existing cart)                        |

### Review findings

- Warm-up: the old-state trap was described as a race condition
- Risk register first draft: all 10 risks P1; ratings didn't match their own "Why"; data and external-system risks missing
- Test plan: test cases without expected results; "API: mock the provider" isn't possible from a test without a stub; too many cases (7 vs 2–4); boundaries need the real number (ask devs for the timeout)
- Interview answers: right content, missing concrete examples and senior vocabulary (idempotency, oracle)

### Scores

- Warm-up: 21/25 (use/teardown 4 · worker cart 4 · readiness label 5 · listener order 5 · old-state trap 3)
- Exercise 3.1 (API exploration): 4/5
- Interview drill: 19/25 (slow UI suite 3.5 · what to automate first 4 · order created twice 4.5 · dependency you don't control 3 · 401 vs 403 4)

### Retrospective

- The test plan task was too broad for one sitting (several days) → for planning tasks: row by row, with a worked example, and Claude completes the rest as a reference when it stops adding learning

---

## Day 9 — API testing with Playwright (9–19 Dec 2026)

### Done

- `toolshop-api` project in the config: no browser, `baseURL` for the API
- API clients in `src/toolshop/api/`: `ProductsApi` (`getProducts`, `getProduct(id)`, `searchProducts(q)`), `AuthApi` (`login`), `UsersApi` (`getMe`); shared types in `types.ts`
- API fixtures in their own file: `productsApi`, `authedRequest` (logs in, creates a context with `Authorization: Bearer <token>`, disposes it), `authedUsersApi`
- `getCredentials()` reads `TOOLSHOP_EMAIL` / `TOOLSHOP_PASSWORD`; `.env` file loaded with `dotenv` in the config, `.env.example` committed
- `src/utils/assert-defined.ts`: `assertDefined` (assertion function that narrows types)
- 9 API tests, about 1 second: product list, details match list, search × 3 (data-driven), unknown ID → 404, own profile, no token → 401, wrong password → 401 with no token
- Housekeeping: removed explanatory comments; removed the AI agent setup files (backup kept for Day 22); `ts-practice/` excluded from ESLint

### Key learnings

- The `request` fixture is an HTTP client with no browser; it uses the project's `baseURL` and `extraHTTPHeaders`
- Check the **exact** status, not `ok()`; add `await response.text()` as a custom message, except for responses with personal data or tokens
- Check shape and rules, not today's data, on a shared environment (`toMatchObject`, `expect.objectContaining`, `expect.any(Number)`)
- `response.json()` returns `any`: write `(await response.json()) as Type` (a visible assertion, not a runtime check); typed ESLint rules flag silent `any`
- Named imports only: `import { test, expect } from '@playwright/test'`; a default import lost the types
- Automatic fixtures run for every test that imports that `test`: API tests need their own fixtures file, or the UI's `consoleErrors` opens a browser
- API clients = page objects for APIs: one per resource, one method per endpoint, return the raw `APIResponse`, no `expect` inside; paths start with `/`
- `noUncheckedIndexedAccess`: `data[0]` may be `undefined`; handle it with an assertion function (`asserts value is T`), not `?.`; assertion functions return nothing, they narrow the variable passed in
- `playwright/no-conditional-in-test`: keep tests linear; guards go into helpers
- `exactOptionalPropertyTypes`: passing `undefined` explicitly to an optional option is refused → `assertDefined(baseURL, …)`
- `playwright.request.newContext()` doesn't read the config: pass `baseURL`; `dispose()` in teardown
- Test-scoped login: Toolshop tokens expire after 300 s; isolation comes from data, not from separate tokens
- Credentials: environment variables; locally a git-ignored `.env` (check with `git check-ignore -v .env` before creating it), in CI secrets; real variables win over the file
- Each tool has its own ignore list: `.gitignore`, ESLint's `globalIgnores`, `.prettierignore`
- Negative tests: exact status, stable part of the error body, and "nothing else happened" (no `access_token`); a 500 where a 4xx was expected is a bug
- Equivalence classes for IDs: well-formed but unknown vs malformed
- Data-driven tests: an array of cases with input **and** expectation (`term`, `expectedInName`), one generated test per case, unique names; collect non-matching values and expect `[]`
- `Promise.all` vs `allSettled`: Playwright API calls resolve for every HTTP status and reject only on network errors

### Findings (Toolshop API)

- `GET /products` and `GET /products/search?q=` work (the frontend uses `QUERY`)
- Error formats are inconsistent: `{ message }` for 401 `/users/me` and 404 `/products/{id}`, `{ error }` for 401 `/users/login` → `MessageErrorResponse`, `LoginErrorResponse`
- A malformed product ID returns 404 like an unknown one (no 422): a design choice, not a bug
- Search is case-insensitive and matches partial words

### Review findings

- Missing parameter name: `private readonly: APIRequestContext` declared a field called `readonly`
- Paths without a leading slash (`'users/login'`, `'users/me'`), twice
- `?.` used to silence `data[0]` instead of handling the empty list
- "done" sent with a failing lint; leftover `console.log`; custom messages dropped during edits
- A type claiming both error fields (`{ message; error }`) when each endpoint returns one
- Data-driven check compared a lowercased name with an uppercase term (test bug, the API was right)
- A real password and personal profile data pasted into the chat from terminal output
- Several exercises left uncommitted, then committed together

### Scores

- Warm-up: 16/25 (techniques 4 · oracle 5 · idempotency 0 · `Promise.all` vs `allSettled` 4 · token scope 3)
- Refresh after a week away: 10/15 (raw response 4 · separate fixtures 4 · teardown 2)
- Exercises: 1.1 5/5 · 1.2 5/5 (after fixes) · 2.1 5/5 · 2.2 5/5 · 3.1 4.5/5 · 3.2 5/5 · 3.3 5/5 · 3.4 5/5
- Interview drill: 15.5/25 (API vs UI 4 · structure 3.5 · authentication 3 · negative tests 3 · personal data in reports 2 · bonus missing)

### Retrospective

- Questions-only instructions were too vague → step-by-step micro-tasks ("create the class", "add the constructor"…) with a review after each worked well
- A week away made it feel forgotten; a 20-minute refresh (diagram + 3 questions) brought it back → weekly rebuild drill: rebuild `ProductsApi` and its fixture from memory

---

## Day 10 — Authentication for UI tests (20–21 Dec 2026)

### Done

- Exploration: Toolshop keeps the login in **localStorage `auth-token`** (a raw JWT, 395 characters, 3 parts); customer lands on `/account` ("My account"), admin on `/admin/dashboard` ("Sales over the years")
- `toolshop-setup` project (`testMatch: /.*\.setup\.ts/`) as a dependency of the Toolshop UI projects; `.auth/*.json` git-ignored
- Setup logs in **through the API** (`getToken(playwright.request, role)`), puts the token into localStorage (`storeToken`), checks the app accepts it (opens the role's page), saves `CUSTOMER_STATE` and `ADMIN_STATE`
- Guest by default; logged-in spec files opt in with `test.use({ storageState: CUSTOMER_STATE })`
- Page objects: `LoginPage` (`goto`, `login` → `AccountPage`), `AccountPage`, `AdminDashboardPage` (`open`, `goto`); `Header` got `signInLink` and `userMenu`; fixtures `loginPage`, `accountPage`
- `src/toolshop/urls.ts` (UI and API URLs shared by config and setup); `getCredentials(role)` with a `Role` union and a `Record<Role, …>` of variable names; admin credentials in `.env`
- Tests: the only UI login test (`login.spec.ts`); logged-in customer sees the user menu; a customer opening the admin dashboard is sent to the login page (with a logged-in precondition)
- ESLint: `playwright/expect-expect` off for `tests/setup/**` (with a why-comment)

### Key learnings

- `storageState` = cookies + localStorage, saved to a file and loaded into each new context; each test still gets its own context
- A setup project runs once per run, before its dependents; if it fails, dependents are skipped ("did not run"): fast, but a single point of failure (retries absorb blips)
- Wait until the login has finished (a page that only exists when logged in) before saving, or you save a logged-out state
- Understand the mechanism before automating it: find where the app keeps the login (DevTools → Application), and verify the format (raw JWT) without pasting the value
- API login in the setup: independent of the login form, but coupled to the storage key and format → the setup checks the app accepts the token; keep one dedicated UI login test
- `page.evaluate(fn, arg)`: the function runs in the browser; pass values as the second argument; the page must be on the right origin first
- A new `newContext()` doesn't read the config: pass the right `baseURL` (the setup project's `request` would hit the UI host)
- A saved state is only valid as long as its token (Toolshop: 5 minutes); an open app refreshes tokens, a saved file can't
- Guest by default, logged in by opt-in: don't test everything twice; duplicate only where guest and customer behave differently
- One shared account = shared data (cart, profile) → random collisions across parallel workers; fresh users for tests that change data
- Strict mode: a locator must match exactly one element; `getByLabel` matches part of the label; password inputs have no ARIA role
- Fixtures that wait for a page make the same check in the test redundant: test something the fixture didn't prove
- Refused access: positive check first (landed on the login page), then negative; prove the role precondition first; the real protection is the API (403)
- An action that can lead to different pages can't return one fixed type (`login()` assumes success)
- `--reporter=list` replaces the HTML reporter; `--reporter=list,html` gives both
- When the editor and the command line disagree, the command line is the source of truth (stale ESLint server after installing a package)

### Incidents

- **Setup timeout:** `page.goto: Timeout 15000ms` on `/auth/login`; the trace showed the document request itself canceled with no response → environment (demo site briefly down), confirmed with `--repeat-each=3` (3/3 passed); no code change
- **Stale storage state:** the account test landed on the login page; the state file was 30 minutes old (the setup hadn't run: test started from the VS Code panel), and its token had expired after 5 minutes → run with the setup as a dependency

### Findings (Toolshop)

- Guest pages call `/users/me` → two 401s plus an app log of the 401 body: one root cause, three console errors
- A logged-in customer opening an admin page is sent to the login page (UX: a "not allowed" message would be clearer)

### Review findings

- Paths without a leading slash again (`'auth/login'`)
- `getByLabel('Password')` matched two elements; labels written with the required `*`
- Saved the state before anything was put into the browser (wrong line order after a refactor)
- Naming: `accountHeader` for a heading, `waitUntilLoads`, `sighInLink`, `access_token` as a variable name
- `.env.example` with placeholder values instead of empty ones
- Refused-access test could pass for the wrong reason (no logged-in precondition)

### Scores

- Warm-up: 17.5/25 (raw response 4 · fixture lifecycle 4.5 · status predictions 5 · credentials 4 · idempotency 0)
- Exploration 1.1: 5/5 · Exploration 3.1: complete
- Interview drill: 14.5/25 (avoid UI login 3 · UI vs API login 4 · stale-state incident 0 · refused access 4 · shared account 3.5) · bonus idempotency 4/5

### Retrospective

- Proposed the `LoginPage` refactor myself; step-by-step micro-tasks keep working
- Incidents are forgotten within a day → write the 4-line story right away
- Plan shortened to 25 days (capstone removed)
