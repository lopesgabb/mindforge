# Plan 001: Fix Reaction Time exercise always reporting `time: 0`

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: This repo is NOT a git repository. Instead,
> compare the "Current state" excerpts below against the live code. If they
> don't match, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

The "Tempo de Reação" exercise computes its session duration as
`Date.now() - Date.now()`, which is always 0 (or near 0), so it falls through
to `|| 0`. Every completed session reports `time: 0`, which is then fed into
`Storage.updateGeneralStats(result.time, ...)` — the user's "Tempo total"
stat on the Profile page silently undercounts every reaction-time session.

## Current state

- `src/exercises/speed.js` — contains 3 speed exercises. The third one,
  `reaction-time` (starts at line 220), has the bug in its `finishGame()`:

```js
// src/exercises/speed.js:298-305 (inside finishGame())
onComplete({
    score,
    correct: results.length,
    total: totalRounds,
    time: Math.round((Date.now() - Date.now()) / 1000) || 0,
    detail: `Média: ${avg}ms | Melhor: ${best}ms`
});
```

- Unlike the sibling exercises in the same file (`speed-math` line 22,
  `quick-match` line 135), `reaction-time` never declares
  `const startTime = Date.now();` in its `init()`. Its `init()` local
  variables are at lines 226-231:

```js
// src/exercises/speed.js:226-231
const totalRounds = 5;
let round = 0;
let results = [];
let waitTimeout = null;
let startTimestamp = null;
let state = 'waiting'; // waiting, ready, go, result, too-early
```

- Repo convention: every exercise captures `const startTime = Date.now();`
  at the top of `init()` and computes
  `Math.round((Date.now() - startTime) / 1000)` at completion. Exemplar:
  `src/exercises/memory.js:36` and `:84`.

## Commands you will need

| Purpose   | Command                                                 | Expected on success |
|-----------|---------------------------------------------------------|---------------------|
| Syntax    | `node --check src/exercises/speed.js`                   | exit 0, no output   |
| Build     | `npm run build`                                         | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope** (the only file you should modify):
- `src/exercises/speed.js`

**Out of scope**:
- The other two exercises in the same file (`speed-math`, `quick-match`) —
  they already compute `time` correctly.
- The scoring formula in `finishGame()` — do not touch `score`, `avg`, `best`.

## Git workflow

Not a git repository — edit in place. Do not run `git init`.

## Steps

### Step 1: Add `startTime` to the reaction-time exercise

In `src/exercises/speed.js`, inside the `reaction-time` exercise's `init()`
(the variable block at lines 226-231 shown above), add one line:

```js
const startTime = Date.now();
```

**Verify**: `node --check src/exercises/speed.js` → exit 0

### Step 2: Use it in `finishGame()`

Replace the broken line in `finishGame()`:

```js
time: Math.round((Date.now() - Date.now()) / 1000) || 0,
```

with:

```js
time: Math.round((Date.now() - startTime) / 1000),
```

**Verify**: `grep -n "Date.now() - Date.now()" src/exercises/speed.js` → no matches

### Step 3: Build

**Verify**: `npm run build` → exit 0

## Test plan

No test infrastructure exists yet (plan 007 establishes it). Manual check:
run `npm run dev`, open `http://localhost:3050/#exercise/reaction-time/1`,
complete the 5 rounds, and confirm the result screen shows a non-zero
`⏱ Ns` line (the elapsed seconds appear under the score).

## Done criteria

- [ ] `grep -c "startTime" src/exercises/speed.js` returns at least 3 (one per exercise)
- [ ] `grep -n "Date.now() - Date.now()" src/exercises/speed.js` returns nothing
- [ ] `npm run build` exits 0
- [ ] Only `src/exercises/speed.js` was modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- The excerpt at "Current state" doesn't match the live file.
- `npm run build` fails twice after a reasonable fix attempt.

## Maintenance notes

- If a global session-timer helper is ever extracted, this exercise should
  adopt it like the others.
