# Interview Questions & Answers

A running bank of interview questions from each learning day, with my answers, scores and model answers.
Revisit it regularly: cover the model answer, answer out loud, then compare.

**Scoring:** 1 = wrong or missing · 3 = correct core idea, missing depth · 5 = interview-ready

---

## Day 1 — First Playwright tests

### Q1. Why does Playwright rarely need explicit waits, while Selenium needs them everywhere?

**My answer (score 3/5):** Playwright assertions already include auto-wait inside all actions like click and check, so there's no need for extra waits. Before clicking a button it waits for conditions like visibility and whether the element is enabled.

**What was missing:** I mixed up actions and assertions (they wait differently), and I didn't explain the Selenium side.

**Model answer:**

> Playwright waits in two ways. Before every **action** (click, fill, check) it runs **actionability checks**: the element must be attached, visible, stable (not animating), able to receive events, and enabled. **Web-first assertions** like `toHaveText` **retry** until the condition holds or the timeout expires (5 s by default). And locators are resolved fresh on every use. Selenium sends each command immediately with no built-in actionability checks; implicit waits only cover the element being _present_, so teams add explicit waits by hand, and every missing one is a potential flaky test.

**Remember:** actions → actionability checks · assertions → retry until timeout · Selenium → manual waits.

**Retest (Day 2 warm-up, score 5/5):** named both kinds of waiting with their purpose. Small addition: actionability also covers **enabled** (clicks) and **editable** (`fill`).

---

### Q2. What's the difference between a locator and an element handle, and why does it matter for flakiness?

**My answer (score 1/5):** A locator describes how to find an element in the DOM. I hadn't heard of element handles before.

**Model answer:**

> An **element handle** (older API, e.g. `page.$()`) points to **one specific DOM node at the moment it was retrieved**. If the page re-renders that part, which is common in React or Vue apps, the handle points to a node that no longer exists, the same problem as Selenium's `StaleElementReferenceException`. A **locator** is a **recipe** for finding elements and is **re-resolved every time it's used**, so re-renders don't break it. That's why Playwright recommends locators and discourages handles: they remove a whole class of flaky failures.

**Remember:** handle = snapshot of a node (goes stale) · locator = recipe (re-resolved each use).

**Retest (Day 2 warm-up, score 4/5):** "locators are taken again from the DOM every time, so they're not stale." Right idea; use the precise wording: **re-resolved on every use**.

---

### Q3. Why is `getByRole` usually preferred over a CSS selector?

**My answer (score 3/5):** When the DOM changes, the locator most likely stays valid. Classes and attributes change, but the nature of the element doesn't: a textbox stays a textbox with the same placeholder or accessible name.

**What was missing:** user perspective, accessibility, readability, and the trade-off.

**Model answer:**

> `getByRole` finds elements the way **users and assistive technologies** perceive them: by role and accessible name. That makes it:
>
> - **Resilient:** it survives refactors of classes, structure and styling.
> - **User-focused:** if the locator breaks, the change probably affected real users too.
> - **A free accessibility check:** if you can't find a button by role, it's probably not accessible.
> - **Readable:** `getByRole('button', { name: 'Save' })` states intent; `.btn-primary > span` doesn't.
>
> **Trade-off:** it depends on accessible markup, and accessible names change when copy changes or the app is translated. That's where `getByTestId` is the better choice: an explicit, stable contract with developers.

**Remember:** resilient · user-facing · accessibility check · readable · trade-off: copy and translation → test IDs.

---

### Q4. What goes wrong with `items.forEach(async item => { await ... })`?

**My answer (score 1/5):** `forEach` is asynchronous and can have `async` in it. **(Incorrect.)**

**Model answer:**

> `forEach` **ignores the promises** returned by an async callback; it doesn't wait for them. All iterations start almost immediately, and the code after `forEach` runs **before they finish**. In a test this means steps run out of order or overlap, the test can end while actions are still running ("Test ended", "Target page has been closed"), and errors inside can go unreported. Use `for...of` with `await` for sequential steps, or `Promise.all` when you deliberately want parallel work, which is rarely correct for UI actions on the same page.

**Example:**

```ts
// ❌ Wrong: forEach does not wait
items.forEach(async (item) => {
  await input.fill(item);
  await input.press('Enter');
});

// ✅ Right: sequential
for (const item of items) {
  await input.fill(item);
  await input.press('Enter');
}
```

**Remember:** `forEach` doesn't wait · use `for...of` · `Promise.all` only for intentional parallelism.

**Retest (Day 2 warm-up, score 5/5):** rewrote `forEach(async ...)` correctly as `for...of` with `await`.

---

### Q5. Why is `await expect(locator).toHaveText(['A', 'B'])` better than separate count and per-item assertions?

_(Added from Day 2 warm-up)_

**My answer (score 4/5):** It checks count, values and exact order at the same time.

**Model answer:**

> With an array, `toHaveText` checks **the number of elements, the text of each one, and their order** in a single assertion. It **retries as a whole** until everything matches or the timeout expires, so it's robust while the list is still rendering. Separate assertions each retry on their own and can pass against different moments of a changing list. When it fails, the message shows the **full expected vs actual list**, which makes the problem obvious, and the test is shorter and states its intent.

**Remember:** count + text + order · one retry for the whole list · clear diff on failure.

---

### Q6. What does `filter({ hasText: 'Item 1' })` match, and why can that be a problem?

_(Added from Day 2 warm-up)_

**My answer (score 3/5):** "Item 1 other", "Item10", anything that starts with "Item 1".

**What was missing:** it's not "starts with": it matches **anywhere** in the text, and **ignores case**.

**Model answer:**

> A string passed to `hasText` is a **case-insensitive substring match anywhere** in the element's text. So `'Item 1'` also matches "Item 10", "My item 1" and "ITEM 1 urgent". Tests work with today's data and break silently when someone adds more data, or worse, act on the wrong element. For an exact match, filter with `has` and an exact text locator:
>
> ```ts
> page.getByRole('listitem').filter({ has: page.getByText('Item 1', { exact: true }) });
> ```
>
> or pass a regular expression anchored at both ends, like `/^Item 1$/`.

**Remember:** substring · anywhere · case-insensitive · use `exact: true` or an anchored regex.

---

### Senior question: One long test or several short ones?

**Scenario:** one test checks completing a todo, the counter, and two filters. If the counter breaks, the filter checks never run. Splitting means repeating setup in four tests. Which would you choose, and what would change your mind?

**My answer (score 2/5):** Use soft assertions, so if an assertion fails, data is collected but the test doesn't fail immediately and the other assertions still run.

**Corrections:**

- A soft assertion failure **still fails the test**, just at the end instead of immediately.
- Soft assertions don't help when an **action** fails (for example, the filter link can't be clicked). The test stops there.
- I didn't make a decision or say what would change it, which is the actual senior skill here.

**Model answer:**

> For this app, I'd split it into focused tests. Setup costs about a second and needs no login or data, so repeating it is cheap, and each failure points to exactly one broken behavior. I'd switch to one longer flow test if setup were expensive (login, seeding data through an API), or if the **sequence itself** is what I need to verify, like a checkout journey. Within a single test, I'd use `expect.soft` for several independent checks on the same screen, so one failure doesn't hide the others.

**Remember:** decide based on **setup cost** and **failure clarity** · flows when the sequence matters · `expect.soft` for multiple checks on one state.

---

## Day 2 — Debugging, locators on a real app, TypeScript types

_Day 2 warm-up results are recorded as retests on Q1, Q2 and Q4, and as new questions Q5 and Q6 above. Warm-up total: 21/25._

### Q7. A test passes locally but fails in CI. Walk me through how you'd investigate it.

**My answer (score 4/5):**

1. Make sure CI keeps traces on failure, to have evidence of the real reason.
2. Read the trace. Possible causes: slow environment (more memory or configuration needed), too many parallel runs/shards at once, tests sharing data or environment state, configuration differences between local and CI.
3. Add more debug logging to the report if needed.

**What was missing:** first establishing whether the failure is **consistent or intermittent**; **reproducing CI conditions locally**; checking **recent changes**; and the full list of local-vs-CI differences.

**Model answer:**

> 1. **Collect evidence first:** traces, screenshots, videos and logs from the failing CI run, and retain traces on failure if they aren't already. I don't change anything until I know why it failed.
> 2. **Consistent or intermittent?** Look at the failure history. Always failing in CI points to an **environment difference**; sometimes failing points to **timing or shared state**.
> 3. **Read the trace:** first red step, before/after snapshots, call log, console and network tabs: an app error, a slow or failed API call, or a test acting too early?
> 4. **Compare environments:** OS (Windows locally, Linux in CI), browser versions, headless mode, viewport, timezone and locale, environment variables, base URL, test data, number of workers, CPU/memory.
> 5. **Reproduce CI conditions locally:** same Docker image, same worker count, `--repeat-each` to surface flakiness.
> 6. **Check what changed:** recent commits to the app, the tests or the pipeline.
> 7. **Fix the cause, not the symptom:** no blind waits or retries. Then prove the fix with repeated runs, and note the cause in the ticket.
>
> Typical causes: tests sharing data or state under parallel runs, race conditions that only show on slower CI machines, environment config differences, and unstable shared environments.

**Remember:** evidence → consistent or intermittent → trace → compare environments → reproduce → recent changes → fix the cause and prove it.

**From my own experience (Day 2):** a cart test failed from three different causes: a race condition (clicked before search results replaced the list), a product page that wasn't loaded yet, and an environment flake (WebKit stopped rendering). Each needed different evidence and a different response.

---

### Q8. When would you choose `getByTestId` over `getByRole`?

**My answer (score 3/5):** When `getByRole` isn't possible because there's no accessible name, or when the team's standard is to use test IDs.

**What was missing:** concrete situations beyond "no accessible name", and the trade-off.

**Model answer:**

> I default to `getByRole`, and use `getByTestId` when:
>
> - **The element has no meaningful role or name**, such as a count badge or a status label (in Toolshop: `cart-quantity`, `search-result-count`).
> - **The accessible name is unstable:** the app is translated, the text is dynamic, or the copy changes often.
> - **Many similar elements repeat** and a role alone is ambiguous, like product cards in a grid.
> - **The team has agreed on test IDs** as the testing contract.
>
> **Trade-off:** test IDs are stable but **not user-facing**, so a test passes even if the element is inaccessible or mislabeled. They're also a contract: developers must know not to remove or rename them. If I can't find an interactive element by role, I also report it as a possible accessibility problem.

**Remember:** no role or name · unstable or translated text · ambiguous repeats · team contract · trade-off: not user-facing.

---

### Q9. What is a union type, and how does it make test code safer than plain strings?

**My answer (score 3/5):** A union type defines a specific list of allowed values. If a variable has a union type and you use a value outside the list, you get an error.

**What was missing:** _when_ the error appears (compile time), and the practical benefits.

**Model answer:**

> A union type like `type Filter = 'All' | 'Active' | 'Completed'` restricts a value to a fixed set. Compared with plain `string`:
>
> - **Errors appear at compile time**, in the editor, before the test runs. A typo like `'Actve'` fails the typecheck instead of producing a confusing failure in CI.
> - **Autocomplete** suggests the allowed values.
> - **Exhaustiveness:** the compiler checks that a `switch` handles every value.
> - **Safer refactoring:** if a value is renamed or removed, every place that uses it is flagged.
>
> **Limit:** types are erased at runtime, so a union doesn't validate data from outside the code, such as API responses. That needs runtime validation.

**Remember:** compile-time error · autocomplete · exhaustive switch · refactoring safety · erased at runtime.

---

### Q10. What does `as const` do, and when is it worth using instead of a plain union?

**My answer (score 2/5):** It makes an array readonly, so it can't be changed, and then you can use it for looping in your code.

**What was missing:** the key effect, **keeping the exact literal values** so a type can be derived from the array. Looping works with any array; that's not what `as const` adds.

**Model answer:**

> `as const` does two things: it makes the value **readonly**, and it keeps the **exact literal values** instead of widening them. `['All', 'Active']` is inferred as `string[]`, but `['All', 'Active'] as const` is `readonly ['All', 'Active']`. That makes it possible to **derive a union type from the array**:
>
> ```ts
> const FILTERS = ['All', 'Active', 'Completed'] as const;
> type Filter = (typeof FILTERS)[number]; // 'All' | 'Active' | 'Completed'
> ```
>
> It's worth it when I need the values **both at runtime** (to loop over them, for example to generate tests) **and as a type**: one source of truth, so they can't drift apart. If I only need the type, a plain union is simpler.

**Remember:** readonly + literal values · derive the type with `(typeof X)[number]` · use when you need values at runtime **and** the type · otherwise a plain union.

**From my own experience (Day 2):** I used `as const` for filters, then noticed the array was never used at runtime, so I switched to a plain union.

---

### Q11. What are the benefits and risks of data-driven tests?

**My answer (score 3/5):** Less code, but many scenarios: write the code once and get, say, 10 tests from 10 cases. The risk is misusing them to test the same scenario with different data; each case should expect a different result.

**What was missing:** how cases behave in the runner, and further risks.

**Model answer:**

> **Benefits:**
>
> - One test body, many cases, and adding a case is just a line of data.
> - The case table is easy to read and review.
> - Each case is a **separate test**: it runs in parallel and is reported on its own, so a failure names the exact case.
>
> **Risks:**
>
> - **Redundant cases** that exercise the same behavior, adding runtime without coverage.
> - **Logic creeping into the body** (`if` per case): a sign the cases are really different tests and should be split.
> - **Generic code is harder to debug**, so test names must include the distinguishing value, and names must be unique.
> - **Runtime grows quickly:** cases × browsers × repeats.
>
> **Rule:** each case should cover a different behavior or boundary, not just different data.

**Remember:** separate tests per case · unique names · different behavior per case · no `if` per case · watch runtime.

---

### Senior question: An app with no accessible names and no test IDs

**Scenario:** you join a team whose app has no accessible names and no test IDs. Every locator is a long CSS path, and the suite is flaky. What do you do in your first month? Who do you talk to, and what do you change in the team's process?

**My answer (score 2/5):** Talk to the dev team and explain that we need accessible names or test IDs on the UI elements we use, for faster locator creation and stable tests. Ask them to add them, and change the process so all new elements have them. This also benefits users, because accessible names are used for accessibility.

**What was right:** talking to developers, asking for accessible names or test IDs, changing the process for new code, and linking it to accessibility.

**What was missing:** measuring the problem first, prioritizing, a step-by-step plan, involving more people, and how to make the process change stick.

**Model answer:**

> **Week 1: measure before changing anything.** Which tests are flaky, how often, and why? Not all flakiness is locators: some is timing, shared data or the environment. This gives me data instead of opinions.
>
> **Weeks 1–2: quick wins.** Quarantine the worst flaky tests so the suite becomes trustworthy again, and fix the top few, proving each fix with repeated runs.
>
> **Weeks 2–4: fix testability at the source, incrementally.**
>
> - **Developers:** agree a convention (accessible names first, test IDs where needed) and make it part of the **definition of done** and code review. Offer to add the attributes myself in small pull requests to show the effort is low.
> - **Designers, product and accessibility specialists:** accessible names are a user and accessibility requirement, not just a testing convenience, which gives the change wider support.
> - **Prioritize critical user flows** (login, checkout); don't rewrite the whole suite at once.
>
> **Make it stick:** a lint rule or review checklist, documented conventions, and tracking the flaky-test rate to show the improvement.
>
> **How I frame it to developers:** fewer false failures blocking their pull requests, and faster feedback. It's a shared benefit, not a QA demand.

**Remember:** measure → stabilize → fix at the source incrementally · involve devs, design, product and accessibility · definition of done · prioritize critical flows · track the flaky rate.

---

## Day 3 — Async JavaScript, network waits, ESLint

### Warm-up (questions on Day 2 topics) — 18/25

#### Q12. Name Playwright's four debugging tools and when you'd use each one.

**My answer (score 2/5):** Trace viewer (full information about the run: screenshots, steps, errors, network, console) and `--debug` (live browser, stepping for deeper analysis). Didn't remember the others.

**Model answer:**

> - **UI mode** (`--ui`): developing tests locally — time-travel through steps, watch mode, locator picker.
> - **Inspector** (`--debug`): step through a test line by line in a real browser.
> - **`page.pause()`**: stop at one specific line and explore the live page (remove before committing).
> - **Trace viewer**: failures you didn't watch, especially in CI — actions, before/after DOM snapshots, call log, console and network.

**Remember:** UI mode = develop · `--debug` = step · `pause()` = stop at one point · trace = investigate afterwards.

---

#### Q13. What is the "old-state trap"? Give an example from your own tests.

**My answer (score 3/5):** The test does an action without being sure of the page's default state, so an assertion can pass even without the action. The expected state must differ from the starting state. (No example given.)

**Model answer:**

> An assertion that can **already pass before the action happened**, so it proves nothing about the action. Examples from my tests: the product list already exists on the home page before filtering by Hammer; the "Bolt Cutters" heading exists on the search results page before opening the product; TodoMVC starts on the "All" filter. Fix: assert on something that's only true after the action, or move away from the default state first.

**Remember:** "Could this already be true on the previous page?"

---

#### Q14. Why must values be read _inside_ `expect.poll`, not before it?

**My answer (score 5/5):** A value read before the poll is read once and never retried. `expect.poll` exists to wait for a condition that takes time; only when it's met does the poll end, otherwise it fails at the timeout.

**Remember:** read changing values inside the retried function.

---

#### Q15. Why was `.first()` dangerous right after a search on Toolshop?

**My answer (score 4/5):** The old product list was still displayed while we started working with it. Wait until the page shows products matching the condition before acting.

**Precision:** the result label had already updated; the **list** hadn't re-rendered yet. `.first()` takes whatever is first _at that moment_.

**Model answer:**

> After a search, the result list re-renders. `.first()` resolves to whatever is first at that moment, which can still be a product from the old list. Fix: wait for a state that's only true after the search (all products match), or locate the product by name instead of by position.

---

#### Q16. What's wrong with `[10, 9, 100].sort()`, and how do you fix it?

**My answer (score 2/5):** Sorts as strings (10, 100, 9); convert with `Number()` first. `sort` also mutates the array, so copy it or use `beSorted()`.

**Corrections:** the elements are already numbers, so `Number()` changes nothing; the fix is a **compare function**. The non-mutating method is `toSorted()`.

**Model answer:**

> Without a compare function, `sort()` converts elements to strings and compares them alphabetically, giving `[10, 100, 9]`. Fix: `sort((a, b) => a - b)` for ascending, `b - a` for descending. `sort()` also mutates the original array; `toSorted()` returns a sorted copy, which matters when you compare a list with its sorted version.

**Remember:** compare function · `a - b` ascending · `toSorted()` doesn't mutate.

---

### Interview drill — 20/30

#### Q17. What does `await` actually do, and what happens to the calling code if an async function isn't awaited?

**My answer (score 3/5):** `await` waits for the promise to be fulfilled or rejected; if fulfilled the code continues, if rejected it throws an error. If not awaited, the function finishes eventually, but code fails later and it's hard to tell what failed.

**What was missing:** that `await` pauses **only the current function**, and what the caller concretely gets.

**Model answer:**

> `await` pauses **only the async function it's in** until the promise settles: fulfilled → continue with the value; rejected → throw the error at that line, where `try/catch` can catch it. Everything else keeps running. If a caller doesn't await an async function, it immediately gets a **pending promise** and moves on. Consequences: it uses the promise instead of the value (`Promise { 'done' }`), errors become **unhandled rejections** or surface somewhere unrelated, and in a test, the test can **end while its steps are still running** ("Test ended", "Target page has been closed"). Also: an async function runs synchronously until its first `await`.

**From my own experience (Day 3):** Snippet C (`start`, `end`, `after await`) and the unhandled rejection crash in Exercise 1.3.

---

#### Q18. Explain the difference between `Promise.all` and `Promise.allSettled`, with an example from test automation for each.

**My answer (score 4/5):** `all` succeeds only if all promises are fulfilled; if one fails it returns that failure without waiting for the rest. `allSettled` waits for all and gives every result. Example for `all`: preconditions — if one fails, fail the test immediately. Example for `allSettled`: removing test data at the end — the test shouldn't fail, but you still see every cleanup error.

**Correction:** `Promise.all` doesn't _run_ promises in parallel — they're already running from the moment they're created. `all` only **waits** for them. (Exercise 1.2: `await` inside the array made it sequential.)

**Model answer:**

> Both wait for several promises that are already running. `Promise.all` resolves with all values if every promise succeeds and **rejects with the first error** as soon as one fails (the others keep running, but their results are discarded). `Promise.allSettled` waits for **all** and returns each outcome as `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`, never throwing. Use `all` for independent preconditions, such as creating test data via the API, where any failure should stop the test. Use `allSettled` for cleanup: try to delete everything, then report every failure.

---

#### Q19. Why do you start `waitForResponse` before the click? What goes wrong otherwise, and why might you not notice?

**My answer (score 3/5):** The click can be too fast and the response arrives before you start waiting. Wait before the action, because a slow or fast application makes the test unstable.

**Precision:** the cause isn't that the click is fast; it's that the **listener only sees responses arriving after it starts**.

**Model answer:**

> `waitForResponse` only sees responses that arrive **after it starts listening**. If you start it after the click, a response that arrived during the click is missed, and the wait times out. Correct pattern: create the promise (start listening) without awaiting, perform the action, then await the promise. You might not notice because a **slow server hides the bug**: if the response takes longer than the gap between click and listener, the test passes. It then fails in a faster environment, like a local Docker setup, and looks like an environment problem.

**From my own experience (Day 3, Exercise 2.2):** with the listener moved after the click, all tests still passed against the public demo, because its responses take 200–300 ms.

---

#### Q20. When would you wait for a network response instead of a UI change? Why not just one of them?

**My answer (score 3/5):** Wait for the network response to be sure the backend sent the right information, then for the UI to be sure it applied it. There can be a gap between the two. Not every action needs both — mostly time-consuming ones.

**What was missing:** the diagnostic value, and concrete reasons to wait on the network.

**Model answer:**

> The UI assertion is the default, because it's what users see. I add a network wait when:
>
> - I need the failure to **point to the right layer**: a timeout or 500 means backend; a 200 with no UI change means frontend
> - the action has **no clear visible result** to wait for
> - overlapping requests can cause **races**: waiting for the page's initial load before acting prevents a slow old response from overwriting a newer one
> - I want to assert on the **status or payload**
>
> I keep both because they answer different questions: the response says the backend did its job; the UI says the user can see it. A 200 doesn't prove the UI works.

**From my own experience (Day 3):** the initial-load `/products` response arrived 11 ms after the sort response and overwrote it. Waiting for the initial load in `beforeEach` fixed both the sort flake and the earlier search flake.

---

#### Q21. What kinds of bugs can a linter catch that TypeScript's type checker can't, and what can neither of them catch?

**My answer (score 4/5):** The type checker checks types. The linter checks bad code patterns like missing awaits and unhandled promises — things that cause issues but aren't about types. Neither catches logic problems.

**Model answer:**

> | Layer                          | Catches                                                           | Example                                                                                                                                  |
> | ------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
> | Type checker                   | wrong types                                                       | `selectFilter(page, 'Done')`                                                                                                             |
> | Linter                         | valid but risky patterns                                          | missing `await`, `waitForTimeout`, `page.pause()`, tests without assertions, `isVisible()` instead of web-first assertions, unsafe `any` |
> | Neither: tests and code review | wrong logic, wrong expectations, timing races, environment issues | `postData()?.includes('"sort"') !== undefined` instead of `=== true`                                                                     |
>
> Some bugs are caught by two linter rules at once (`missing-playwright-await` and `no-floating-promises`), which is useful defense in depth.

---

### Senior question: A teammate wants `waitForTimeout(2000)` after every navigation

**Scenario:** a 400-test suite. A teammate proposes adding `waitForTimeout(2000)` after every navigation, "because it fixed the flaky tests". What's your position, what evidence do you bring, and what do you propose?

**My answer (score 3/5):** Against it: it works for a given setup, but as soon as performance or configuration changes it causes problems, 2000 ms won't be enough, the number keeps increasing, and the suite gets slower. Better to wait for the backend or handle each situation properly, case by case.

**What was missing:** numbers, evidence of root causes, a concrete plan, and acknowledging the teammate's real problem.

**Model answer:**

> "The flakiness is real, and the sleeps did reduce it, so the problem is worth solving. But fixed sleeps have three costs:
>
> - **Time:** 400 tests × ~3 navigations × 2 s is about **40 minutes** of waiting per run, roughly 10 minutes even with 4 workers.
> - **They don't fix the cause:** in our suite, traces showed three different causes — an app race between requests, a page not yet loaded, an overloaded machine. A sleep fixes none of them reliably.
> - **They decay:** when the environment slows down, 2 s stops being enough, and the number creeps up.
>
> **Proposal:** take the most flaky tests, read their traces, and fix each cause with a condition-based wait (web-first assertions, a page-ready check, `waitForResponse`). Keep `no-wait-for-timeout` as a lint error. Track the flaky rate before and after. I'm happy to pair on the first few."

**Remember:** acknowledge the problem · cost in numbers · evidence of real causes · concrete plan · prevention (lint) · measure the result.

---

## Day 4 — Playwright config, projects, modules

### Warm-up (questions on Day 3 topics) — 19/25

#### Q22. An async function is called without `await`. What does the caller get, and when does the function's code run?

**My answer (score 3/5):** The caller gets a pending status, and the code continues to run in the background while other lines execute.

**Corrections:** the caller gets a pending **promise** (an object). Nothing runs "in the background": JavaScript has one thread.

**Model answer:**

> The caller immediately receives a **pending promise**. The function's code starts running **right away, synchronously, until its first `await`**. Then control returns to the caller, which continues with its next lines. The rest of the function resumes later, as a microtask, once the awaited promise settles.

---

#### Q23. Why did `Promise.all([await a(), await b()])` take as long as running them one after another?

**My answer (score 4/5):** `await` inside `Promise.all` breaks the parallel execution and runs them sequentially.

**Model answer:**

> Each `await` inside the array finishes before the next call even **starts**, so the calls run one after another, and `Promise.all` receives values that are already done. `Promise.all` doesn't start anything itself; it only waits for promises that are already running. Pass the promises without `await`: `Promise.all([a(), b()])`.

---

#### Q24. In a `waitForResponse` predicate, why match on URL and method but not on the status code?

**My answer (score 3/5):** URL and method identify the request; the status is the result of the action, so it belongs in an assertion. (Sentence unfinished.)

**Model answer:**

> The predicate decides **which** response I mean; the assertion decides **whether it's good**. If the status is in the predicate, an error response never matches, so the wait runs into a **timeout**, and the failure looks like "the request never came" instead of "the backend returned 500".

---

#### Q25. Many tests time out at once, within the same minute. First suspicion, and how do you check it?

**My answer (score 4/5):** Usually the local machine is overloaded with too many workers; check CPU and reduce workers.

**Model answer:**

> A **shared resource**, not many separate bugs: the machine, the network or the server. Check the **trace timings**: if the API answered quickly but the browser was slow (page creation, running JavaScript), it's the machine. Watch CPU in Task Manager and re-run with fewer workers to compare. If the API itself was slow or failing, it's the server or network.

**From my own experience (Day 3):** API responses took 50–80 ms while page creation took 3–14 s; 4 workers instead of 11 gave 150/150 green.

---

#### Q26. One bug the linter caught, and one neither the linter nor the type checker could catch.

**My answer (score 5/5):** The linter caught a test without assertions. Neither caught `includes('"sort"') !== undefined`, which is always true.

---

### Interview drill — 21/30

#### Q27. What belongs in `playwright.config.ts`, and what belongs in a test?

**My answer (score 3/5):** Global configuration goes in the config: timeouts, URLs (global or per project), browsers. File-specific settings, like a bigger test timeout for a slow file, can go in `test.use`.

**Correction:** `timeout` is **not** a `test.use` option. For one file: `test.describe.configure({ timeout })`; for one test: `test.setTimeout()` (or `test.slow()`). `test.use` sets **browser** options like `baseURL` or `actionTimeout`.

**Model answer:**

> Rule: anything that changes between **environments, machines or apps** goes in the config; the test only says **what to check**. In my project, the config holds each app's `baseURL` and `testIdAttribute` (per project), browsers, timeouts, workers, retries and trace settings. Test files contain only test data, steps and assertions, so moving Toolshop to a local Docker copy is a one-line change. Exceptions go in the narrowest scope: `test.use()` for one file's browser options, `test.describe.configure({ timeout })` for a slow file.

---

#### Q28. Explain the four Playwright timeouts, and how an action timeout changes what a failure looks like.

**My answer (score 4/5):** Test timeout for the whole test; action timeout for each click, fill etc.; navigation timeout for `goto` and other navigations; expect timeout for assertions. Without an action timeout, the test fails by the test timeout and you don't see the real reason.

**Model answer:**

> | Timeout    | Default | Limits                                                |
> | ---------- | ------- | ----------------------------------------------------- |
> | Test       | 30 s    | the whole test, including hooks and fixtures          |
> | Expect     | 5 s     | each web-first assertion or `expect.poll`             |
> | Action     | none    | each `click`, `fill`, `check`…                        |
> | Navigation | none    | `goto`, `reload`, `goBack`, `goForward`, `waitForURL` |
>
> Without action and navigation timeouts, a stuck step waits until the whole test timeout is used up, and the error is a generic "Test timeout exceeded". With an action timeout, the test fails **earlier**, and the error names **the action and its locator**. A click that navigates is still an action; the new page is then checked with `toHaveURL` or `waitForURL`.

**From my own experience (Day 4):** a wrong button name failed after exactly 10 s with "locator.click: Timeout 10000ms exceeded", naming the locator.

---

#### Q29. What are projects used for besides running several browsers?

**My answer (score 3/5):** Running tests for different applications, or on different devices like desktop and mobile.

**Model answer:**

> A project is a named group of tests with its own settings. Besides browsers:
>
> - **Different apps:** in my suite, `todo-*` and `toolshop-*` projects each have their own `testDir`, `baseURL` and `testIdAttribute`
> - **Environments:** the same tests against staging and a local Docker copy
> - **Devices:** desktop vs mobile presets
> - **Setup projects:** log in once, save the session, and let other projects depend on it
> - **Special settings:** fixed `locale` and `timezoneId`, or a slower app with a longer timeout

---

#### Q30. Why can retries be dangerous, and how do you use them safely?

**My answer (score 4/5):** Retries hide failures: if you only look at pass/fail, you miss that a test fails 50% of the time and needs a real fix. Use retries in CI so occasional environment errors don't break the pipeline, but collect reports and investigate every failure. No retries locally.

**Model answer:**

> A test that fails and then passes on retry is reported as **flaky**, not failed. That's the danger and the tool: if nobody watches the flaky count, real problems hide behind green builds. Safe use: retries **in CI only** (1–2), traces kept on retry, the flaky list reviewed regularly, each flaky test investigated, fixed or quarantined. **No retries locally**, so every failure is visible while developing.

---

#### Q31. Why move helpers into modules, and what did you change so the move didn't weaken your safety checks?

**My answer (score 4/5):** Several test files for the same app can use them, and test files and framework files are easier to read separately. I made sure Playwright rules and type checks cover both `tests` and `src`.

**Model answer:**

> Shared code in one module means one place to fix bugs, and test files that read like specifications. I **exported only what tests use** (the response check stayed private) and moved framework code to `src/`. Because the Playwright ESLint rules only covered `tests/**`, I extended them to `src/**`, then proved it by removing an `await`: both `no-floating-promises` and `missing-playwright-await` reported it. TypeScript already covered `src` through `tsconfig.json`.

---

### Senior question: The 25-minute suite that developers skip

**Scenario:** the CI suite takes 25 minutes, and developers merge without waiting for it. You can change the config, the tests and the pipeline.

**My answer (score 3/5):** First find out why they merge without waiting: if it's not about time, address that. If it is, agree on an acceptable time for the merge pipeline, typically smoke tests of 5–10 minutes, reduce the suite to that with its coverage trade-offs, and move the rest to a separate regression suite that runs nightly or several times a day.

**What was missing:** making the suite faster **before** cutting coverage, enforcement, and trade-offs for each option.

**Model answer:**

> 1. **Diagnose:** ask the team why they skip it, and look at the report for where the 25 minutes go.
> 2. **Make it faster without losing coverage:** fix the slowest tests (set up data through the API instead of the UI), remove duplicate coverage, and **shard** across CI machines: 25 minutes on one machine becomes about 6 on four.
> 3. **Split by purpose:** a risk-based smoke suite on every merge request (under 10 minutes); the full suite on `main` and nightly.
> 4. **Enforce:** make the merge-request check required in branch protection.
> 5. **Measure:** pipeline duration, and how many bugs the nightly run catches that the merge suite missed.
>
> **Trade-offs:** sharding costs CI resources; nightly runs find bugs a day later and need an owner for triage; a smaller merge suite can miss bugs, so choose it by risk, not by convenience.

**Remember:** diagnose → faster before smaller → split by risk → enforce → measure.

---

## Day 5 — Page Object Model, components

### Warm-up (questions on Day 4 topics) — 15/25

#### Q32. The rule for config vs test, with one example of each from your project.

**My answer (score 2/5):** The config holds global configuration like URLs, timeouts and browsers; if a test needs something specific, like a timeout, it belongs to the test.

**Model answer:**

> **Rule:** anything that changes between **environments, machines or apps** goes in the config; the test only says **what to check**. Config example: each app's `baseURL` and `testIdAttribute` in its project. Test example: the search word `'pliers'` and the assertion that every product matches it.

---

#### Q33. With `baseURL: 'https://demo.playwright.dev/todomvc/'`, which URLs do `goto('/')` and `goto('')` open, and why?

**My answer (score 3/5):** `'/'` opens `https://demo.playwright.dev/`, `''` opens `https://demo.playwright.dev/todomvc/`. I didn't understand why.

**Model answer:**

> Relative URLs follow the same rules as links. Think of `baseURL` as the folder you're standing in. A path starting with `/` means "from the **site root**" (like going to `C:\`), so the `/todomvc/` part is replaced. An empty path means "**stay where you are**", so it opens the base itself. A path like `'about'` means "inside where you are": `.../todomvc/about`, but only if the base ends with `/`.

---

#### Q34. Why did `--grep '@smoke'` work in PowerShell but return "No tests found" as an npm script?

**My answer (score 3/5):** PowerShell needs quotes because `@` is special; in an npm script (Linux) the quotes become part of the tag name.

**Correction:** npm scripts on Windows run in **cmd.exe**, not Linux. On Linux (bash), `'@smoke'` works.

**Model answer:**

> In PowerShell, `@` is special (splatting), so it must be quoted. npm runs scripts in **cmd.exe** on Windows, where single quotes aren't quote characters, so `'@smoke'` reached Playwright **with the quotes** and matched nothing. The unquoted `@smoke` works in cmd and in bash, so that's the portable form for scripts.

---

#### Q35. What's the difference between `--grep` and `--project`?

**My answer (score 4/5):** `--grep` filters by tag or describe name; `--project` runs the tests of one project with its config. They can be combined.

**Model answer:**

> `--grep` matches the **full test title** (tags, describe and test name) and selects **what kind** of test runs. `--project` selects **where and how** it runs: which app, browser and settings. Combined: `--grep @smoke --project=todo-chromium`.

---

#### Q36. You moved helpers from `tests/` to `src/`. What could have silently stopped working, and how did you prove it hadn't?

**My answer (score 3/5):** Type checks and lint checks, because the folders they cover were configured manually.

**Model answer:**

> TypeScript kept working (`tsconfig.json` already included `src`). The **ESLint Playwright rules** only covered `tests/**`, so `missing-playwright-await` would have stopped checking the moved code. I extended the rule block to `src/**`, then **proved it** by removing an `await` in `src/`: both `no-floating-promises` and `missing-playwright-await` reported it.

---

### Interview drill — 20/30

#### Q37. What problems does the Page Object Model solve, and what problems can it create?

**My answer (score 3/5):** It solves duplication: a locator is in one place, so a change is one edit. Problems: files get too big (split into components), or the team makes them too small (components with one field).

**Model answer:**

> **Solves:** locators and UI knowledge in one place; tests read as user intent (`openProduct`, `addToCart`); and, most important in my experience, page objects **hold the synchronization**: my `HomePage.goto()` waits for the initial product response, which fixed a real race, and no test can forget it.
> **Can create:** "god" page objects with hundreds of methods; over-abstraction (classes with one field); assertions buried inside actions, hiding what's tested; deep inheritance chains where one change breaks everything.

---

#### Q38. Should page objects contain assertions? Readiness wait vs verification, with examples.

**My answer (score 4/5):** Readiness assertions are allowed, e.g. checking in `goto` that the page really opened. Checking the number of product cards is a test verification and belongs in the test. Complex, repeated verifications go in a separate assertions file.

**Model answer:**

> Two uses of `expect`: a **readiness wait** answers "can I continue?" and belongs in the page object, as part of the action's contract: `searchFor` waits for the search response and the result label; `ProductPage.waitUntilLoaded` waits for the heading. A **verification** answers "does the app behave correctly?" and belongs in the test: the cart shows `1`. Complex, reused verifications become named helpers in an assertions module (`expectOnlyProductsMatching`). An action must never **silently verify something unrelated**.

---

#### Q39. What is a component object, and when would you create one?

**My answer (score 4/5):** A class describing part of a page. Use it for parts used on more than one page, or when a page has too many locators.

**Model answer:**

> A class for one part of the UI, **scoped to a root locator**, so its locators can't match elements elsewhere on the page. Create one for parts shared across pages (my `Header`, composed into `HomePage` and `ProductPage`), for **repeated** parts (a product card: `homePage.productCard('Bolt Cutters').price`), or when a page object grows too large.

---

#### Q40. Should a navigating action return the next page object? Trade-offs.

**My answer (score 3/5):** It can, but then the page must know about the other page and check that we landed there. Otherwise the test must create the page object and verify the landing, which can be forgotten.

**Model answer:**

> Returning it (`openProduct(name): Promise<ProductPage>`) makes the flow explicit and lets the method **wait for the new page** before returning. The cost is **coupling**: page objects import each other, and changes ripple. It also doesn't fit actions that can lead to **different** pages (login success vs error). I limited the coupling by letting `ProductPage` own its readiness check (`waitUntilLoaded`), so `HomePage` knows nothing about the product page's details.

---

#### Q41. Composition or inheritance for shared page parts?

**My answer (score 3/5):** Probably always composition, because it's easier to maintain; deep inheritance causes problems later.

**Model answer:**

> Composition by default: each page has `readonly header: Header`, and a page without a header simply doesn't have one. One shallow `BasePage` level is acceptable for things truly shared by **every** page. What causes pain is **deep** chains, where a change at the top breaks everything below. (Avoid "always" in interviews: name when the other option is fine.)

---

### Senior question: The 2,000-line `BasePage`

**Scenario:** every page object extends a 2,000-line `BasePage` with 150 methods, including assertions; tests break whenever someone changes it. Improve it without stopping feature work for weeks.

**My answer (score 3/5):** Go through the methods one by one and decide whether each belongs in `BasePage`, with comments on what to do. Change it in small commits, method by method: keep it if really needed, move it to the page that uses it, or move shared assertions to an assertions file. Make it a review rule that methods belong to the files that use them. Run all checks after each commit.

**What was missing:** measurement and quick wins, team agreement, a gradual migration strategy, prevention beyond review, and how to measure progress.

**Model answer:**

> 1. **Measure first:** find unused methods ("Find All References") and **delete them**: the safest, quickest win. Find which methods cause the most breakage.
> 2. **Agree with the team**, so nobody keeps adding to `BasePage` while it shrinks.
> 3. **Strangler approach:** new pages use components and composition from day one; old methods move to the page or component that uses them **when someone touches that code anyway**. Mark old methods `@deprecated`, so editors show them crossed out. Verifications move to an assertions module.
> 4. **Small, safe steps:** each move is its own commit, with the full suite green before and after.
> 5. **Prevent regrowth:** a written convention, review checks, an ESLint `max-lines` limit, a required reviewer for `BasePage`.
> 6. **Measure progress:** `BasePage` size over time, and how often a change to it breaks tests.

**Remember:** measure → delete dead code → agree → strangle gradually → prevent → measure.

---

## Day 6 — Custom fixtures

### Warm-up (questions on Days 4–5) — 21/25

#### Q42. Readiness wait vs verification, with examples and where each lives.

**My answer (score 5/5):** A readiness wait makes sure you can continue (e.g. `goto` checks the new page really opened); a verification is the purpose of the test (e.g. the cart count increases after adding an item). Readiness waits live in page objects; verifications in tests, or in a separate file when complex and repeated.

---

#### Q43. `openProduct(name)` returns a `ProductPage`: one advantage, one cost.

**My answer (score 4/5):** Cost: one page must know about the other, and code can get bulky. Advantage: the readiness check for the new page can't be forgotten; tests focus on verification.

**Addition:** the cost is called **coupling**; and an action that can lead to different pages (login success vs error) can't return one fixed type.

---

#### Q44. What happens with `const add = todoPage.addTodos; await add(['Item 1']);`, and why?

**My answer (score 3/5):** It errors, because `addTodos` is taken without its parameters and loses its `this`.

**Correction:** the parameters are fine; the function is taken without its **object**.

**Model answer:**

> `this` is decided **at the moment of the call**: it's whatever stands before the dot. `todoPage.addTodos(...)` has `todoPage` before the dot, so `this` works. `const add = todoPage.addTodos` copies only the function, with no link to the object; calling `add(...)` has nothing before the dot, so `this` is `undefined` (class code runs in strict mode), and `this.newTodoInput` throws "Cannot read properties of undefined". Unlike a Java method reference (`todoPage::addTodos`), JavaScript doesn't bind the object. Fixes: `todoPage.addTodos.bind(todoPage)` or an arrow wrapper `(items) => todoPage.addTodos(items)`. Arrow-function fields keep `this` because they capture it when created. It bites when passing methods as callbacks (`names.map(homePage.openProduct)`); ESLint's `unbound-method` warns about it.

---

#### Q45. (Day 4 repeat) The rule for config vs test.

**My answer (score 4/5):** The config has what changes between browsers, projects and applications; everything just related to the test belongs in the test.

**Model answer:** see Q27 — environments, machines or apps → config; what to check → test, with an example of each.

---

#### Q46. (Day 4 repeat) With `baseURL: 'https://shop.example.com/app/'`, which URLs do `goto('/')`, `goto('')` and `goto('cart')` open?

**My answer (score 5/5):** `https://shop.example.com/` (root), `https://shop.example.com/app/` (stay where you are), `https://shop.example.com/app/cart`.

---

### Interview drill — 21/30

#### Q47. What is a Playwright fixture, and what are its advantages over `beforeEach`?

**My answer (score 3/5):** Code run before each test, like a precondition; stored in a separate file and called by name; has setup and teardown together, so no `afterEach` needed.

**Correction:** fixtures don't run before _each_ test: only for tests that **ask** for them.

**Model answer:**

> A fixture is something a test **asks for by name** in its parameters (`async ({ homePage }) => ...`). Playwright creates it **on demand**, only for tests that request it, hands it in, and tears it down afterwards. Compared with `beforeEach`: defined once and reusable in any file; **setup and teardown live together** in one function; fixtures **build on each other** (my `todoPageWithItems` builds on `todoPage`, which builds on `page`); fully **typed**; and no shared `let` variable assigned in one place and used in another.

---

#### Q48. What does `await use(...)` do, and when does teardown run?

**My answer (score 4/5):** It waits while the test uses the fixture; after the test finishes, passed or failed, teardown happens. Fixtures can be used in different files.

**Model answer:**

> `await use(value)` **hands the value to the test and waits until the test has completely finished**. Everything before it is setup; everything after it is teardown. Teardown runs **even when the test fails**, which makes fixtures the right place for cleanup, such as deleting test data created through the API. With several fixtures, teardown runs in reverse order of setup.

---

#### Q49. Test-scoped vs worker-scoped fixtures: when to use each, and the main risk?

**My answer (score 3/5):** Test-scoped: fresh for each test, like a fresh page. Worker-scoped: one per worker process, so all tests in that worker use the same browser state, which causes issues if one test changes test data.

**Correction:** each test still gets its own page and context; what's shared is **the worker fixture's own value**.

**Model answer:**

> **Test-scoped** (default): created and torn down for each test; for anything a test changes, like page objects or test data. **Worker-scoped** (`{ scope: 'worker' }`): created **once per worker** and shared by all tests that worker runs; for **expensive, read-only** setup, like an auth token or a test user. It can't use test-scoped fixtures like `page`. Risk: **shared mutable state**: if tests change the shared value (e.g. add to one user's cart), results depend on which tests ran before in the same worker, an order-dependent flake. Mitigation: keep shared things read-only, or add a test-scoped reset (e.g. empty the cart before each test). Also: tokens can expire during long runs.

---

#### Q50. What are option fixtures? Examples.

**My answer (score 4/5):** Options are used per project, applied in the scope of the project, like `baseURL` or the test ID attribute; `consoleErrorMode` is one in our project.

**Model answer:**

> An option fixture has a **default value** and is marked `{ option: true }`; the config **overrides** it per project (or at top level), and other fixtures and tests read it like any fixture. Built-in examples: `baseURL`, `testIdAttribute`. Mine: `consoleErrorMode: ['report', { option: true }]`, set per Toolshop project from an environment variable, typed in the config with `defineConfig<ToolshopOptions>`. Use case: run the same tests with different settings (user role, locale, feature flags) without duplicating them.

---

#### Q51. When would you use an automatic fixture, and what are its risks?

**My answer (score 4/5):** Only when really needed by every test, like our console error reporting. Risk: you don't see them in the tests; they're hidden and can be forgotten.

**Model answer:**

> For **suite-wide rules** every test should follow without asking: collecting console errors, attaching logs, checking for leftover state. Risks: they're **invisible** in test code, so document them loudly in the fixtures file; they cost time in **every** test; and a failing automatic fixture fails every test. Keep them few.

---

### Senior question: Console errors fail all 400 tests

**Scenario:** a new check fails every test on browser console errors; on the first run, all 400 tests fail on known, harmless errors. Some want to drop it; others want to ignore every error containing "401". What do you recommend, and how do you roll it out?

**My answer (score 3/5):** First report all issues to the log to learn the baseline; then understand the known errors and filter them out where possible; once runs are clean without known harmless errors, turn on failing.

**What was missing:** responses to both camps, how precise the filter must be, and evidence from my own project.

**Model answer:**

> **Dropping it** loses real value: it's the only check that catches new JavaScript errors. **Ignoring all "401"** is too broad: it would also hide a real authentication failure. In our app, every console error carries a **source URL**, so the allow-list can be precise ("401 from `/users/me` for guests"). Text from hashed bundle files (`chunk-XPTZBBTO.js`) changes every build, so those entries need care.
> **Rollout:** 1) report-only, to learn the baseline; 2) report the noise to developers as bugs (expected 401s shouldn't be logged as errors); 3) a precise allow-list, each entry with a reason and an owner; 4) fail on anything **new**, switched per environment with an option (report locally, fail in CI once clean); 5) review the allow-list regularly so it shrinks.

**Remember:** neither drop nor broad filter → baseline → precise allow-list with reasons → fail on new → per-environment option.

---

## Day 7 — Mock interview (Week 1)

Asked as a real interview: one question at a time, with follow-ups. Use these to practice **speaking** answers aloud.

### M1. Walk me through the framework you built most recently. How is it structured, and why?

**Feedback:** good layers (pages → sections → components, actions layer, API preconditions, smoke/regression by area). Open with a one-sentence summary, then layers, then why; add numbers (tests, run time, stability). Be ready to defend custom element wrappers ("what do they add over `getByRole`?").

**Strong opening:**

> "A Playwright/TypeScript framework for a content-management SaaS: page objects split into reusable components, an actions layer for each page, and test data created through the API with fixture teardown. About N tests, smoke under X minutes. Here's why each layer exists…"

### M2. Follow-up: you kept assertions in action classes. Was that right? What would you do today?

**Feedback:** strong — pragmatic, honest, with a cheap migration path (naming convention). Add: readiness checks belong in actions; the real risk is **hidden verifications** inside actions.

### M3. Tell me about a flaky test you investigated.

**Feedback:** good story; tell it as **situation → evidence → cause → fix → result**.

> "Typing into the editor failed in CI about one run in ten. The trace showed we typed while the editor was still initializing. Cause: the editor accepted input before its data had loaded. Fix: the open-editor action waits for the specific initialization responses. Result: 0 failures in 20 repeated runs, and it stayed off the flaky list."

### M4. Follow-up: how did you implement the wait, and why does the order matter?

**My answer (5/5):** `waitForResponse` placed before the click, because listeners only track after they're initiated.

### M5. Follow-up: are 3–4 green runs enough for a 1-in-10 flake?

**Feedback:** good: repeated runs of that test in the PR, daily reports, Jira tickets for flaky tests. Add the metric: flaky rate before vs after over two weeks.

### M6. How do parallel tests avoid each other's data, and what happens to it afterwards?

**Feedback:** good: test-specific data from fixtures, deleted in teardown.

### M7. Follow-up: what if cleanup doesn't run (cancelled job, crash, failed delete)?

**Feedback:** nightly cleanup of a dedicated automation environment is a valid answer. On shared environments, add unique naming or tagging so cleanup only deletes automation data.

### M8. You join a team with 600 UI tests, 45 minutes, ~8% failing runs nobody investigates. Your first 90 days?

**My answer:** quarantine long-broken tests to get a clean signal (with tasks to bring them back), daily triage, ensure smoke coverage of critical areas, then an audit and optimization (API preconditions, test necessity).

**What makes it senior:**

> **Days 1–30:** talk to developers about why they distrust the suite; measure a baseline (flaky rate, duration, top 10 failing tests); classify failures with traces (environment / test / app); quarantine with an owner and a deadline; daily triage.
> **Days 30–60:** speed and coverage: API setup instead of UI, sharding, a risk-based merge suite under 10 minutes.
> **Days 60–90:** prevention: required checks, lint rules, review standards, flaky-rate tracking.
> **Success:** under 1% flaky, developers stop re-running, a fast merge suite.

### Questions to ask the interviewer (prepare 2–3)

- How do developers and QA share ownership of automated tests?
- What's your current flaky rate, and how do you track it?
- What would success in this role look like after six months?

---

## Day 8 — Test design, risk-based selection, API basics

### Warm-up (questions on Days 2–6) — 21/25

#### Q52. What does `await use(value)` do inside a fixture, and when does the code after it run?

**My answer (score 4/5):** setup → `use` hands the value to the test and waits → teardown after the test.

**Addition:** teardown runs **even when the test fails**, which is why fixtures are the right place for cleanup.

---

#### Q53. A worker-scoped fixture holds one test user, and several tests add products to that user's cart. What goes wrong?

**My answer (score 4/5):** tests share the cart and see each other's products; fix with a shared user and a cart emptied before each test.

**Addition:** name the symptom: an **order-dependent flake**. Results depend on which tests ran before in the same worker.

---

#### Q54. Your `HomePage.searchFor()` contains an `expect` on the result label. Why is that allowed in a page object?

**My answer (score 5/5):** the label shows the search finished, so it's a readiness wait, not a verification.

---

#### Q55. In one sentence: why must `waitForResponse` be started before the action?

**My answer (score 5/5):** the listener only sees responses that arrive after it starts.

---

#### Q56. What is the "old-state trap"? Give one example from your Toolshop tests.

**My answer (score 3/5):** described acting before the page is ready, which is a **race condition**, a different problem.

**Model answer:**

> The old-state trap is an **assertion that can already pass before the action happened**, so it proves nothing about the action. Example: after filtering by Hammer, asserting "products are shown" passes on the home page too. A race condition is an **action** that happens too early (clicking `.first()` before results re-render). A race makes tests flaky; an old-state trap makes them useless, silently, which is worse.

---

### Interview drill — 19/25

#### Q57. Our UI suite has 300 tests and takes 40 minutes. What would you do?

**My answer (score 3.5/5):** audit for duplicates, move logic checks to the API, keep wiring checks in the UI.

**What was missing:** measure first, API setup instead of UI setup, parallelization/sharding, a concrete example.

**Model answer:**

> First I'd measure: the slowest and flakiest tests, and which ones check the same thing. Then I'd push logic down. For example, in my Toolshop plan, cart-total calculations are API tests, and the UI keeps one test proving the total is displayed. Next, I'd move setup out of the UI: logging in and filling the cart through the API saves seconds per test. Finally, I'd run in parallel and shard in CI. The goal isn't a number of tests; it's fast feedback with the same risk coverage.

---

#### Q58. A new feature, checkout, and limited time. How do you decide what to automate first?

**My answer (score 4/5):** risk table with impact and likelihood; P1/P2 first; decide per risk what goes to the backend and what to the UI.

**What was missing:** an example, what you deliberately won't do, a first happy-path smoke test.

**Model answer:**

> I'd start with a short risk session: what could go wrong, with likelihood and impact. On checkout, for example, "payment reported successful when it wasn't" is P1 because it's high impact and nobody notices it. P1 risks get automated first, at the lowest level that catches them, with one UI test per flow for the wiring. P3 risks, like finding an invoice, get only smoke coverage. And I'd write down what's out of scope so the team agrees on it.

---

#### Q59. How would you test that an order isn't created twice?

**My answer (score 4.5/5):** simulate double click, reload and simultaneous API requests; after each, check via the API that only one order exists; plus a normal UI flow checking the invoice.

**Model answer:**

> I'd cover how duplicates actually happen: a double click, a reload, a retry after a timeout. At the API level, I'd send two identical requests **in parallel** with `Promise.all` and assert that exactly one order exists. That tests **idempotency**. In the UI, I'd double-click Confirm and reload, then verify through the API, by order ID, that there's still only one order. The UI shows what the user sees; the API tells the truth.

---

#### Q60. How do you test something you don't control, like a payment provider?

**My answer (score 3/5):** mock with `page.route()`, or ask developers for a system that works as the payment provider.

**What was missing:** the limit of `page.route()` (browser requests only), what to simulate, the drift trade-off, and confident wording.

**Model answer:**

> I don't test a real provider's failures; I simulate them. In the browser I use `page.route()` to return a 500, a timeout, or a slow response just under and just over the timeout limit, and check the user sees a clear message and no order is created. For the backend's call to the provider, I'd ask developers for a stub provider in the test environment. That's testability, and I raise it early. Because mocks can drift from reality, I'd also keep a few happy-path tests against the provider's sandbox.

---

#### Q61. What's the difference between 401 and 403?

**My answer (score 4/5):** 401 = incorrect login; 403 = logged in, but not allowed.

**Model answer:** 401: **not authenticated**, we don't know who you are (wrong password, or a missing, invalid or expired token). 403: **authenticated, but not authorized** for this resource (e.g. a customer calling an admin endpoint).

---

### Senior discussion points (from the exercises)

#### Q62. Is a UI test that compares the shown total with the API's value a UI test or an API test?

> A UI test. A test's level is set by **what it tests**, not by the tools it uses. The API is the **oracle**: where the expected value comes from. Choosing the oracle is a trade-off: the live API value always matches current prices but won't catch a wrong calculation (the API tests' job); a value computed from known test data is independent but needs stable data.

#### Q63. Why does a P3 risk still get a smoke test?

> Priority sets **depth**, not existence. A smoke test is cheap, often already covered by flows we test anyway (every test that logs in covers "login fails"), and low likelihood isn't zero. P3 doesn't get edge cases or variations; that time goes to P1. "Out of scope" is different: no test from us at all, usually because someone else owns it or it can't be tested here.

#### Q64. Why test server-side validation through the API if the UI already blocks invalid input?

> Client-side validation is UX; server-side validation is security. Anyone can skip the browser and send a request directly, so the server must re-validate (e.g. an invoice with payment details that never passed the check must be rejected).

---

## Day 9 — API testing with Playwright

### Warm-up (questions on Days 3, 6 and 8) — 16/25

#### Q65. Name the four test-design techniques, with a Toolshop example for each.

**My answer (score 4/5):** equivalence classes (login valid/invalid), boundary values (cart quantity 0, 1, 99, 100), state transitions (logged in vs guest view), decision table (logged in × products × payment method × verified payment).

**Corrections:** boundary values must match the exact limit (for 1–99: 0, 1, 99, 100; for 1–100: 0, 1, 100, 101). State transitions are about _moving_ between states (validate → change method → confirm must validate again). In a decision table, collapse impossible combinations instead of testing all 16.

---

#### Q66. What is a test oracle? Give an example from your test plan.

**My answer (score 5/5):** the source of the expected result: API data as the oracle for the UI, or known test data (prices) as the oracle for the API.

---

#### Q67. What does idempotency mean, and how would you test it for creating an order?

**My answer (score 0/5):** forgot the word.

**Model answer:**

> Doing the same request twice has the same effect as doing it once. To test it for orders, send two identical "create order" requests in parallel and check through the API that exactly one order exists. Real APIs often support it with an idempotency key: a unique ID in a header, so the server ignores repeats.

---

#### Q68. `Promise.all` vs `Promise.allSettled`: which for two identical requests?

**My answer (score 4/5):** `all` rejects as soon as one fails; `allSettled` returns every outcome. I'd use `allSettled`.

**Correction:** Playwright API calls don't reject on 4xx/5xx; they resolve with the response and reject only on network errors. So `Promise.all` plus checking each `status()` is enough.

---

#### Q69. A logged-in user for many API tests, login takes 300 ms: test-scoped or worker-scoped token?

**My answer (score 3/5):** test-scoped, so tests don't interfere.

**Model answer:**

> The token doesn't make tests interfere: it's read-only proof of identity. Interference comes from the user's **data**: two tokens for the same user still share one cart. Toolshop tokens expire after 300 seconds, so a worker-scoped token would cause random 401s in long workers. Test-scoped is simplest and always fresh; if the suite grows, worker-scoped with a refresh near expiry. Isolation comes from separate users or resetting data, not from separate tokens.

---

### Interview drill — 15.5/25

#### Q70. When would you test something through the API instead of the UI?

**My answer (score 4/5):** preconditions through the API; the pyramid; equivalence classes and boundaries in the API, the UI for wiring; e.g. login happy path in the UI, negative combinations through the API.

**Model answer:**

> Most checks belong at the API level: fast, stable, and they reach cases the UI blocks. For example, in my Toolshop suite, nine API tests (search variations, wrong password, unknown product ID, missing token) run in about a second with no browser. The UI then needs only one test per behavior to prove the wiring. I also use the API for preconditions, like logging in or filling a cart, when how the data is created isn't what the test checks.

---

#### Q71. How do you structure API tests in a framework?

**My answer (score 3.5/5):** client classes per resource with their paths, returning raw responses; fixtures create the clients; tests use the fixtures.

**Model answer:**

> Three layers, like page objects. API clients, one per resource (`ProductsApi` with `getProducts`, `getProduct(id)`, `searchProducts(q)`), know only _how_ to call: paths and methods. They return the raw response, so tests can check any status, and contain no assertions. Fixtures create the clients, in a separate file from the UI fixtures, because my UI file has an automatic fixture that opens a browser. The base URL lives in the config, so tests contain no URLs.

---

#### Q72. How do you handle authentication in your API tests?

**My answer (score 3/5):** credentials in `.env`; log in through the API and store the token for later requests.

**Model answer:**

> A fixture logs in through the API, then creates a request context that sends the token in the Authorization header, and disposes it after the test. It's test-scoped because Toolshop tokens expire after five minutes. Credentials come from environment variables: locally from a git-ignored `.env` file, in CI from secrets. The plain `request` fixture stays unauthenticated, which is exactly what my 401 tests use.

---

#### Q73. What makes a good negative API test?

**My answer (score 3/5):** the specific status: 401 not authenticated, 403 not allowed, 404 not found.

**Model answer:**

> Three checks. The exact status: a 500 where I expect a 401 is a bug, so "not OK" isn't enough. The stable part of the error body, with `toMatchObject`. And that nothing else happened: my wrong-password test checks 401, `{ error: 'Unauthorized' }`, and that no `access_token` came back. Writing them, I found the API uses two error formats, `message` and `error`, and reported it as an inconsistency.

---

#### Q74. Test reports contain full response bodies with customers' personal data. What do you change, without hurting debuggability?

**My answer (score 2/5):** stop printing `response.text()`, show only the status.

**Model answer:**

> Test environments shouldn't contain real customer data: test accounts use fake data. Then split by endpoint: for responses without personal data, like products, keep the body in the failure message; for sensitive ones, like user profiles, name the endpoint and status, or show a version with sensitive fields masked. Traces also record request and response bodies, so check what CI keeps, for how long, and who can read it.

---

#### Q75. Do Playwright API calls reject the promise on a 404?

**Model answer:** No: they resolve for any HTTP status, including 404 and 500, and reject only on network errors. You check `response.status()` yourself.

---

### Senior discussion points (from the exercises)

#### Q76. Should an API client method return the parsed data or the raw response?

> The raw `APIResponse` by default: tests check status codes, including errors, and a method returning only the parsed product makes "unknown ID → 404" impossible to test. Some teams add convenience methods (e.g. `getProductData(id)`) for setup code that only needs data. No assertions in the client: it knows _how_ to call, tests decide _what_ to check.

#### Q77. Why `assertDefined` instead of `?.` or an `if` in the test?

> With `noUncheckedIndexedAccess`, `data[0]` is `Product | undefined`. `?.` hides the empty case: the test then fails later with a misleading 404 for `/products/undefined`. An `if` in the test breaks the "tests are linear" rule (`no-conditional-in-test`). An assertion function (`asserts value is T`) fails fast with a clear message and narrows the type for the rest of the test.

#### Q78. Where do test credentials come from?

> Never from code. Environment variables: locally from a git-ignored `.env` (checked with `git check-ignore` before creating it), documented by a committed `.env.example`; in CI from secrets. Real variables win over the file. Missing values fail immediately with a clear message, never with a silent default.

---

## Day 10 — Authentication for UI tests

### Warm-up (questions on Day 9) — 17.5/25

#### Q79. Why do your API client methods return the raw `APIResponse`?

**My answer (score 4/5):** tests need the status too, e.g. to check 200 and not 201.

**Addition:** the strongest reason is negative tests: "unknown ID → 404" and "no token → 401" need the status.

---

#### Q80. In `authedRequest`, what happens before `use`, after it, and when does the "after" part run?

**My answer (score 4.5/5):** before: credentials, login, status check, a new context with the token (test-scoped because the token is short-lived); after: dispose.

**Additions:** each test gets its own context; the teardown runs even when the test fails.

---

#### Q81. Predict: unknown product ID; `/users/me` without token; wrong password; customer calls an admin-only endpoint.

**My answer (score 5/5):** 404, 401, 401, 403.

---

#### Q82. Where do credentials come from locally and in CI? What did you check before creating `.env`?

**My answer (score 4/5):** `.env`, git-ignored; CI variables in the pipeline.

**Additions:** `git check-ignore -v .env` before the file exists, so a secret can never be committed (once pushed, it's in the history); in CI they're encrypted **secrets**, masked in logs.

---

#### Q83. Idempotency (repeat).

**My answer (score 0/5):** forgot again. Memory hook: **"idem" = "the same"**; an elevator button pressed five times calls one elevator.

---

### Interview drill — 14.5/25

#### Q84. How do you avoid logging in through the UI before every test?

**My answer (score 3/5):** log in once through the API, store the authenticated state, reuse it.

**Model answer:**

> A setup project runs before the UI projects and logs in once per run, through the API, then saves the browser's storage state to a git-ignored file. Logged-in spec files opt in with `test.use({ storageState })`; guest is the default. Each test still gets its own fresh browser context, so tests stay isolated; they only share the starting state. In my Toolshop framework, that's one login of about a second per run instead of one per test.

---

#### Q85. Log in through the UI or the API in the setup? Trade-offs?

**My answer (score 4/5):** through the API, for speed and independence from UI changes; keep a separate UI login test; the API and the way the state is stored can change too.

**Addition:**

> The API version couples the setup to how the app stores its login (Toolshop: a raw JWT in localStorage `auth-token`). So the setup checks the app accepts the token by opening `/account`: a changed key fails loudly in the setup, not silently in fifty tests.

---

#### Q86. Logged-in tests start failing as if logged out in longer runs. Investigate and fix.

**My answer (score 0/5):** didn't remember, although it happened on Day 10.

**Model answer (story template):**

> **Situation:** a new logged-in test failed: the account page never loaded. **Evidence:** the error snapshot showed the login page, so the app had redirected; the saved state file was 30 minutes old, so the setup hadn't run (the test was started from the VS Code panel with the setup project unticked); the token inside had expired, since Toolshop tokens live five minutes. **Cause:** a stale storage state with an expired token; an open app refreshes tokens, a saved file can't. **Fix:** always run the setup as a dependency, so each run logs in fresh; for runs longer than the token's lifetime, log in per worker or refresh the token.

---

#### Q87. How do you test that a customer can't access admin pages?

**My answer (score 4/5):** log in as a customer and prove it (user menu instead of Sign in), open an admin page, check you land on the login page or an error.

**Additions:** the precondition matters because a guest is redirected too: a broken session would make the test pass for the wrong reason. The UI redirect is UX; the real protection is the API: a customer token on an admin endpoint must get 403.

---

#### Q88. All UI tests run as one shared logged-in account. Problems and changes?

**My answer (score 3.5/5):** data overlaps (cart, changed user data); keep the shared user where that's fine, a new customer per test for tests that change data.

**Model answer:**

> Shared data collides, and with parallel workers it collides randomly: order-dependent flakes. Only one role is tested: guest and admin behavior disappear; in my project, running everything logged in hid the guest-only console errors. One broken login skips every test. I'd make guest the default, opt into roles per file, and create fresh users through the API in a fixture for tests that change data.

---

#### Q89. Idempotency, and how to test it for orders?

**My answer (score 4/5):** the same request sent twice should not create a second order; the second gets the same response.

**Precision:** same **effect**, not necessarily the identical response. Send two identical requests in parallel, then check through the API that exactly one order exists.

---

### Senior discussion points (from the exercises)

#### Q90. Why must a refused-access test prove the user's role first?

> Because the refusal (a redirect to login) also happens for a guest. If the saved session were broken, the test would pass for the wrong reason. Asking for the `accountPage` fixture (which only loads when logged in) turns that into a clear setup failure.

#### Q91. Why does a fixture-waited check not belong in the test?

> If the fixture already waited for "My account", checking it again can't fail in the test body. Test something the fixture didn't prove: the header shows the user menu instead of "Sign in".

#### Q92. Why can't `getByRole('textbox')` find a password field?

> `<input type="password">` has no ARIA role. Use `getByLabel` (or a test ID when the label is ambiguous, e.g. a "show password" toggle).

---

## Interview tips

### Learned on Day 1

- **Answer the whole question.** If it says "compared with Selenium", give the comparison.
- **Senior questions want a decision**, plus the conditions under which you'd change it.
- **Name the trade-off** for every technique; there's always one.
- **"I don't know, but here's how I'd reason about it"** beats guessing.

### Learned on Day 2

- **Use your own experience.** "In my framework, a cart test failed because…" is far more convincing than a textbook answer.
- **Process questions want a plan over time:** what you'd do first, next, and how you'd know it worked.
- **Say _when_, not just _what_.** For every tool (`as const`, test IDs, data-driven tests), say when it's worth using and when it isn't.

### Learned on Day 3

- **Precision matters.** "The click is too fast" vs "the listener only sees later responses": interviewers notice the right mechanism.
- **Bring numbers.** "40 minutes of sleeping per run" convinces more than "it's slow".
- **In team disagreements, acknowledge the real problem first**, then propose a better solution and how you'd measure it.

### Learned on Day 4

- **State the rule, then the examples.** "Anything that changes between environments goes in the config" before listing timeouts and URLs.
- **For "too slow" problems: faster before smaller.** Optimize and parallelize before cutting coverage, and say how you'd enforce and measure the result.
- **Use your own project as the example** whenever the question allows it.

### Learned on Day 5

- **Avoid absolutes.** "Composition by default, and here's when inheritance is fine" beats "always composition".
- **For refactoring questions: never big-bang.** Measure, delete what's unused, migrate gradually, prevent regrowth, measure again.
- **Name your strongest evidence.** The best answer about page objects was in your own code: waits that fixed a real race.

### Learned on Day 6

- **Get definitions exactly right.** "Fixtures run only for tests that ask for them" vs "before each test" is the difference an interviewer notices.
- **In "two camps" questions, answer both camps**, then propose the middle path with a rollout plan.

### Learned on Day 7 (mock interview)

- **Stories:** situation → evidence → cause → fix → result. Name the evidence (a trace, a metric), not just the fix.
- **Open with one summary sentence**, then details.
- **Plans over time:** 30/60/90 days, with success criteria.
- **People:** say who you'd talk to and how you'd communicate progress.
- **Ask good questions at the end**; they show seniority too.

### Learned on Day 8

- **Always give an example**, ideally from your own project: "for example, in my Toolshop plan…". Right content without an example sounds junior.
- **Use the vocabulary:** idempotency, oracle, equivalence class, boundary, testability. Each one signals experience.
- **State methods confidently.** "Usually I…" twice sounds unsure; say what you do and when you'd choose otherwise.
- **Name the limits of your tools** (`page.route()` sees only browser requests), then the alternative.

### Learned on Day 9

- **One project detail per answer:** "nine API tests in about a second", "tokens expire after 300 seconds", "I found two error formats". You have the experience now; use it.
- **Name what you found, not only what you did.** Findings (an API inconsistency, a privacy risk in logs) show a tester's eye.
- **For security questions, keep the value and remove the risk:** don't just drop the debugging information; mask it or split by sensitivity.

### Learned on Day 10

- **Incidents are your best stories:** write them down in four lines right after debugging (situation → evidence → cause → fix), with the numbers.
- **Say _how_, not just _what_:** "a setup project as a dependency, opt-in per file" beats "store the state".
- **Mention where the real protection is:** UI checks are UX; the API is security.
