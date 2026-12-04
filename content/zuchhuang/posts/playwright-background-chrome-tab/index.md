---
{
  "title": "Testing a Background Chrome Tab with Playwright",
  "description": "Check whether Chrome actually hid a tab, then test the order of freeze, resume, and timer events.",
  "published": "2026-12-04",
  "tags": ["playwright", "testing", "webdev"],
  "license": "cc-by-nc-nd-4"
}
---

A dashboard that refreshes when you return to a tab is easy to test by hand. Open another tab, wait, then switch back. I expected the same sequence in a Playwright check, but after bringing a second tab to the front the first page still said its visibility was `visible`. A test that starts from that state cannot tell you much about what the dashboard does in the background.

I reduced the check to two tabs and a timer, then ran it against a clean local Chrome profile and an isolated hosted one. The browser ran separately from the test script in both cases.

## Measure visibility before testing a freeze

The [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) reports whether a document is visible. Getting a handle to another tab or bringing that tab to the front is an input to the test. Read `document.visibilityState` in the original tab to see the result.

Playwright can apply focus emulation when attaching over Chrome DevTools Protocol (CDP). Its [`noDefaults` attachment option](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp) skips that and several other overrides for the browser's existing default context. It arrived in Playwright 1.60. Select `browser.contexts()[0]` for this experiment. A context created with `browser.newContext()` still gets Playwright's usual defaults.

## Run the experiment

Use a disposable Chrome with a separate user data directory and a loopback debugging endpoint. On a machine with Chrome on the path, this starts one. Substitute your Chrome executable as needed.

```sh
profile_dir="$(mktemp -d)"
google-chrome --headless --user-data-dir="$profile_dir" --remote-debugging-port=9222
```

In another terminal, install the same Playwright version used in the experiment. Save the JavaScript below as `freeze-check.cjs`. Use a fresh Chrome profile for each command if you want to compare the two modes with the same starting conditions.

```sh
npm install --save-exact playwright@1.65.2
BROWSER_CDP_URL=http://127.0.0.1:9222 node freeze-check.cjs --with-defaults
BROWSER_CDP_URL=http://127.0.0.1:9222 node freeze-check.cjs
```

The first command checks the background tab's visibility with the attachment defaults. The second waits for Chrome to report the tab as hidden and then uses [`Page.setWebLifecycleState`](https://chromedevtools.github.io/devtools-protocol/tot/Page/#method-setWebLifecycleState) to force a freeze and resume. That experimental CDP command makes the test independent of when Chrome might choose to freeze an idle tab by itself.

```js
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const { setTimeout: delay } = require('node:timers/promises');
const { chromium } = require('playwright');

const fixture = `<!doctype html>
<meta charset="utf-8">
<title>Chrome lifecycle test</title>
<output id="state">ready</output>
<script>
  const state = document.querySelector('#state');
  window.trace = [];
  const record = (name) => window.trace.push({ name, at: performance.now() });

  document.addEventListener('freeze', () => {
    record('freeze');
    setTimeout(() => {
      record('timer');
      state.textContent = 'timer finished';
    }, 50);
  }, { once: true });
  document.addEventListener('resume', () => record('resume'), { once: true });
</script>`;

async function probe(context, holdMs, withDefaults) {
  const page = await context.newPage();
  let foreground;
  let stage = 'load fixture';
  try {
    await page.goto('data:text/html,' + encodeURIComponent(fixture));
    foreground = await context.newPage();
    await foreground.bringToFront();
    if (withDefaults) {
      await delay(1000);
      return { visibilityWithDefaults: await page.evaluate(() => document.visibilityState) };
    }
    stage = 'wait for a hidden document';
    await page.waitForFunction(() => document.hidden, null, { polling: 100, timeout: 8000 });
    const cdp = await context.newCDPSession(page);
    try {
      stage = 'freeze and resume the document';
      await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
      const holdStart = performance.now();
      try {
        await delay(holdMs);
      } finally {
        await cdp.send('Page.setWebLifecycleState', { state: 'active' });
      }
      const elapsedInRunner = performance.now() - holdStart;
      stage = 'wait for the document timer';
      await page.waitForFunction(
        () => document.querySelector('#state').textContent === 'timer finished',
        null,
        { timeout: 8000, polling: 100 },
      );
      stage = 'validate event order';
      const trace = await page.evaluate(() => window.trace);
      assert.deepEqual(trace.map(event => event.name), ['freeze', 'resume', 'timer']);
      const [freeze, resume, timer] = trace;
      return {
        visibilityBeforeFreeze: 'hidden',
        holdMs,
        elapsedInRunner: Math.round(elapsedInRunner),
        freezeToResumeMs: Math.round(resume.at - freeze.at),
        freezeToTimerMs: Math.round(timer.at - freeze.at),
        events: trace.map(event => event.name),
      };
    } finally {
      await cdp.detach();
    }
  } catch (error) {
    throw new Error(`Could not ${stage} (${error.name}).`);
  } finally {
    await page.close();
    if (foreground) await foreground.close();
  }
}

async function main() {
  const endpoint = process.env.BROWSER_CDP_URL;
  if (!endpoint) throw new Error('Set BROWSER_CDP_URL to a disposable Chrome endpoint.');
  const withDefaults = process.argv.includes('--with-defaults');
  const browser = await chromium.connectOverCDP(endpoint, {
    timeout: 15000,
    noDefaults: !withDefaults,
  });
  try {
    const [context] = browser.contexts();
    const startingPages = context.pages().length;
    for (const holdMs of withDefaults ? [0] : [300, 850]) {
      const result = await probe(context, holdMs, withDefaults);
      assert.equal(context.pages().length, startingPages);
      console.log(JSON.stringify({ chrome: browser.version(), ...result }));
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  const safeMessage = /^Could not [a-z ]+ \([A-Za-z]+\)\.$/.test(error.message);
  console.error(safeMessage ? error.message : 'Chrome lifecycle check failed.');
  process.exitCode = 1;
});
```

## What the two Chrome runs showed

With attachment defaults, the original tab still reported `visible` after the foreground tab was selected. With `noDefaults`, both browser environments reported `hidden` before the freeze. The test held the freeze for 300 ms and 850 ms from the runner. For both holds, the page recorded `freeze → resume → timer`.

The timer was scheduled for 50 ms inside the freeze handler. Chrome suspends [freezable tasks](https://developer.chrome.com/docs/web-platform/page-lifecycle-api#state-frozen) while the page is frozen, including timer callbacks. After resuming, the callback may still have to wait to be scheduled. Assert the event order. Absolute milliseconds can vary with hidden-tab scheduling and round trips to the browser.

The two environments used Chrome 158.0.8127.108 locally and Chrome 158.0.8127.88 remotely. I work on Cloudbrowser, which supplied the second test browser. The [hosted connection guide](https://cloudbrowser.tv/docs/connections) describes the browser-level authenticated WSS endpoint used in that run. The page and timing checks were identical after attachment. Keep a remote endpoint in your local environment or CI secret store.

## Apply the check to an app

For a dashboard, replace the fixture callback with an observable state change such as a refresh indicator clearing after a response. Check `hidden` before applying the transition. Keep the freeze interval and the test timeout in the runner process so they can keep going while the document's timers are suspended.

This test covers a forced freeze and resume of an existing document in Chrome. Test a reload or browser-managed tab discard separately if the feature is expected to recover when the old JavaScript heap is gone. Stop the local Chrome when you finish with the disposable profile.
