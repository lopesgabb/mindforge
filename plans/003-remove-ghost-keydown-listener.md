# Plan 003: Remove the ghost keyboard listener in Quick Match

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: This repo is NOT a git repository. Compare the
> "Current state" excerpts below against the live code. If they don't match,
> treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

The "Comparação Rápida" (quick-match) exercise attaches a `keydown` listener
to `document`. The listener only removes itself when a key is pressed AFTER
the timer hit zero — and even then it processes the keypress first. If the
user navigates away mid-game, the listener survives the page swap and keeps
calling `checkAnswer()` on every ArrowLeft/ArrowRight/a/d press anywhere in
the app, mutating stale game state and throwing errors against removed DOM
nodes. Multiple plays stack multiple listeners.

## Current state

- `src/exercises/speed.js` — the `quick-match` exercise (starts line 123).
  The buggy listener:

```js
// src/exercises/speed.js:192-197
// Keyboard shortcuts
document.addEventListener('keydown', function keyHandler(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a') checkAnswer(true);
    if (e.key === 'ArrowRight' || e.key === 'd') checkAnswer(false);
    if (timeLeft <= 0) document.removeEventListener('keydown', keyHandler);
});
```

Problems: (1) self-removal happens only after a keypress when `timeLeft <= 0`
— never on navigation; (2) `checkAnswer` runs before the removal check;
(3) `checkAnswer` dereferences `correctEl` (line 177:
`const correctEl = container.querySelector('#correct-count');`), which is
detached after navigation.

- Navigation replaces `#page-container` innerHTML (see `src/main.js`
  `handleRoute()`), so after leaving the page `container.isConnected` is
  `false`.

## Commands you will need

| Purpose   | Command                                | Expected on success |
|-----------|----------------------------------------|---------------------|
| Syntax    | `node --check src/exercises/speed.js`  | exit 0, no output   |
| Build     | `npm run build`                        | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope** (the only file you should modify):
- `src/exercises/speed.js` (the `quick-match` exercise only)

**Out of scope**:
- The `keydown` listeners in other exercises that attach to elements INSIDE
  `container` (e.g. `speed-math`'s input listener at line 90) — those are
  garbage-collected with the container and are fine.
- `src/main.js` / `src/core/utils.js` — no global listener-registry change
  in this plan.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Make the listener self-cleaning and dead-state-safe

Replace the block at lines 192-197 with:

```js
// Keyboard shortcuts
document.addEventListener('keydown', function keyHandler(e) {
    if (!container.isConnected || timeLeft <= 0) {
        document.removeEventListener('keydown', keyHandler);
        return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'a') checkAnswer(true);
    if (e.key === 'ArrowRight' || e.key === 'd') checkAnswer(false);
});
```

The guard runs BEFORE `checkAnswer`, so a stale listener detaches itself on
the first keypress after navigation or game end without touching game state.
(`container` is the `init()` parameter and is captured by the closure.)

**Verify**: `node --check src/exercises/speed.js` → exit 0

### Step 2: Build

**Verify**: `npm run build` → exit 0

## Test plan

No test infrastructure yet (plan 007). Manual check: `npm run dev`, open
`http://localhost:3050/#exercise/quick-match/1`, answer a couple of pairs
with ArrowLeft/ArrowRight, navigate to "Início" mid-game, press ArrowLeft —
confirm no console errors and no score mutation (DevTools console stays
clean).

## Done criteria

- [ ] The `keyHandler` in `src/exercises/speed.js` checks `container.isConnected` before calling `checkAnswer`
- [ ] `npm run build` exits 0
- [ ] Only `src/exercises/speed.js` was modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- The listener excerpt doesn't match the live file.
- `container` is not in scope at the listener (file restructured since
  planning).

## Maintenance notes

- This is the only `document`-level listener added by an exercise (verified
  during the audit). If future exercises need document/window listeners, the
  systemic fix is a `registerListener()` companion to
  `Utils.registerTimer()` cleaned by `clearTimers()` — deferred deliberately.
