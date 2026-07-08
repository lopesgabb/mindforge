# Plan 002: Stop the MOT animation loop when the user navigates away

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

The MOT (Multiple Object Tracking) exercise runs a `requestAnimationFrame`
loop that is only cancelled when all rounds finish. The app's navigation
cleanup (`Utils.clearTimers()` in `src/main.js:172`) only clears
`setTimeout`/`setInterval` ids — RAF ids are a different id space and are
never registered there. If the user navigates away mid-exercise (back button,
bottom nav), the loop keeps running forever against a detached canvas,
burning CPU/battery on every frame until full page reload.

## Current state

- `src/exercises/mot.js` — the MOT exercise. The animation loop:

```js
// src/exercises/mot.js:133-139
function animate() {
    if (phase === 'tracking' || phase === 'highlight') {
        updateBalls();
    }
    draw();
    animFrame = requestAnimationFrame(animate);
}
```

The only cancellation is at game end:

```js
// src/exercises/mot.js:141-144 (inside startRound())
function startRound() {
    if (round >= totalRounds) {
        cancelAnimationFrame(animFrame);
```

- `src/core/utils.js:26-39` — the timer registry; `clearTimers()` calls
  `clearInterval`/`clearTimeout` only, so registering a RAF id there would
  NOT cancel it. Do not route the fix through `registerTimer`.

- Navigation mechanism: `src/main.js` `handleRoute()` replaces
  `#page-container`'s innerHTML, which detaches the canvas from the
  document. A detached element has `isConnected === false`.

## Commands you will need

| Purpose   | Command                              | Expected on success |
|-----------|--------------------------------------|---------------------|
| Syntax    | `node --check src/exercises/mot.js`  | exit 0, no output   |
| Build     | `npm run build`                      | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope** (the only file you should modify):
- `src/exercises/mot.js`

**Out of scope**:
- `src/core/utils.js` — do NOT add RAF support to the timer registry in this
  plan; `clearInterval` on a RAF id is undefined behavior and the registry
  change would affect every exercise.
- `src/main.js` — the routing/cleanup flow stays as is.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Guard the loop with `canvas.isConnected`

In `src/exercises/mot.js`, change `animate()` to bail out (without
scheduling the next frame) once the canvas has been detached by navigation:

```js
function animate() {
    if (!canvas.isConnected) return;
    if (phase === 'tracking' || phase === 'highlight') {
        updateBalls();
    }
    draw();
    animFrame = requestAnimationFrame(animate);
}
```

The `canvas` variable is already in scope (declared at line 37:
`const canvas = container.querySelector('#mot-canvas');`).

**Verify**: `node --check src/exercises/mot.js` → exit 0

### Step 2: Build

**Verify**: `npm run build` → exit 0

## Test plan

No test infrastructure yet (plan 007). Manual check: `npm run dev`, open
`http://localhost:3050/#exercise/mot-tracking/1`, start the exercise, then
press the bottom-nav "Início" while balls are moving. In DevTools >
Performance (or the FPS meter), confirm no continuous rAF work remains after
navigation.

## Done criteria

- [ ] `grep -n "isConnected" src/exercises/mot.js` returns at least 1 match inside `animate()`
- [ ] `npm run build` exits 0
- [ ] Only `src/exercises/mot.js` was modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- The `animate()` excerpt doesn't match the live file.
- `canvas` is not in scope where `animate()` is defined (would indicate the
  file was restructured since planning).

## Maintenance notes

- Lines 215-218 of the same file contain a dead `balls.forEach` with an empty
  body (comment "will be drawn in next frame") — harmless, deliberately left
  out of scope here; candidate for a cleanup pass.
- If more canvas/RAF exercises are added, consider a shared
  `registerAnimationFrame` in `src/core/utils.js` with proper
  `cancelAnimationFrame` handling in `clearTimers()` — that is the systemic
  fix this plan intentionally defers.
