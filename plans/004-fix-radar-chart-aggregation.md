# Plan 004: Make the radar chart axes match their advertised data sources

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

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

The Profile radar chart's own comments promise "Velocidade + UFOV" and
"Atenção + MOT + mindfulness", but the code aggregates only the raw
`speed`/`attention` category buckets. The three "advanced" exercises
(Dual N-Back, MOT, UFOV) are all lumped into the Memória axis, and
mindfulness sessions never appear at all. Users who train mostly the
science-backed advanced exercises see a misleading skills profile.

## Current state

- `src/ui/dashboard.js` — `drawRadarChart()` aggregates per-category stats:

```js
// src/ui/dashboard.js:38-45
const values = [
    avg(['memory', 'advanced']),      // Memória + N-Back
    avg(['speed']),                    // Velocidade + UFOV
    avg(['attention']),                // Atenção + MOT + mindfulness
    avg(['logic', 'patterns']),        // Raciocínio
    avg(['physical']),                 // Condicionamento Físico
    avg(['musical'])                   // Percepção Musical
];
```

- **Root constraint**: `categoryStats` (see `src/data/storage.js:181-193`)
  stores one bucket per CATEGORY, and all three advanced exercises write to
  the single `advanced` bucket (`src/main.js:577` calls
  `Storage.updateCategoryStats(exercise.category, ...)`). Per-exercise
  granularity exists only in the `scores` table (`db.scores`, each row has
  `exerciseId` and `score`) — accessible via `Storage.getAllScores()`
  (`src/data/storage.js:171-179`), which returns
  `{ [exerciseId]: [{score, ...}, ...] }`.

- Exercise id → axis mapping (ids verified in source):
  - **Memória**: `memory-cards`, `sequence-recall`, `number-memory`, `dual-nback`
  - **Velocidade**: `speed-math`, `quick-match`, `reaction-time`, `ufov-training`
  - **Atenção**: `stroop-test`, `focus-finder`, `schulte-table`, `mot-tracking`
  - **Raciocínio**: `number-sequence`, `pattern-matrix`, `word-analogy`, `odd-one-out`, `visual-sequence`, `color-pattern`
  - **Musical**: `rhythm-challenge`, `melody-memory`
  - **Físico**: no rows in `scores` — HIIT and breathing only call
    `updateCategoryStats('physical'|'mindfulness', ...)` (see
    `src/main.js:665` and `:742`), so the Físico axis must keep using
    `categoryStats`. Mindfulness contributes to the Atenção axis via
    `categoryStats` (matching the existing comment).

## Commands you will need

| Purpose   | Command                              | Expected on success |
|-----------|--------------------------------------|---------------------|
| Syntax    | `node --check src/ui/dashboard.js`   | exit 0, no output   |
| Build     | `npm run build`                      | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope** (the only file you should modify):
- `src/ui/dashboard.js`

**Out of scope**:
- `src/data/storage.js` — do not change how stats are recorded; this plan
  only changes how they are read.
- The canvas drawing code below line 47 — geometry, rings, labels stay as is.
- The axis labels array (line 25) — same 6 axes, same order.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Compute per-exercise averages from the scores table

In `drawRadarChart()` (after the existing
`const stats = await Storage.getCategoryStats();` at line 26), load scores
and build a helper:

```js
const allScores = await Storage.getAllScores();

const AXIS_EXERCISES = {
    memoria:    ['memory-cards', 'sequence-recall', 'number-memory', 'dual-nback'],
    velocidade: ['speed-math', 'quick-match', 'reaction-time', 'ufov-training'],
    atencao:    ['stroop-test', 'focus-finder', 'schulte-table', 'mot-tracking'],
    raciocinio: ['number-sequence', 'pattern-matrix', 'word-analogy',
                 'odd-one-out', 'visual-sequence', 'color-pattern'],
    musical:    ['rhythm-challenge', 'melody-memory']
};

function avgByExercise(ids, extraCats = []) {
    let total = 0, count = 0;
    ids.forEach(id => {
        (allScores[id] || []).forEach(s => {
            const v = Number(s.score);
            if (Number.isFinite(v)) { total += v; count++; }
        });
    });
    extraCats.forEach(c => {
        const s = stats[c];
        if (s && s.count > 0) { total += s.totalScore; count += s.count; }
    });
    return count > 0 ? Math.min(100, Math.round(total / count)) : 0;
}
```

**Verify**: `node --check src/ui/dashboard.js` → exit 0

### Step 2: Replace the values array

Replace the block at lines 38-45 (shown in "Current state") with:

```js
const values = [
    avgByExercise(AXIS_EXERCISES.memoria),                      // Memória + N-Back
    avgByExercise(AXIS_EXERCISES.velocidade),                   // Velocidade + UFOV
    avgByExercise(AXIS_EXERCISES.atencao, ['mindfulness']),     // Atenção + MOT + mindfulness
    avgByExercise(AXIS_EXERCISES.raciocinio),                   // Raciocínio
    avg(['physical']),                                          // Condicionamento Físico
    avgByExercise(AXIS_EXERCISES.musical)                       // Percepção Musical
];
```

Keep the existing `avg()` helper (lines 29-36) — it is still used for the
Físico axis.

**Verify**: `node --check src/ui/dashboard.js` → exit 0

### Step 3: Build

**Verify**: `npm run build` → exit 0

## Test plan

No test infrastructure yet (plan 007 — once it lands, `avgByExercise` is a
good extraction candidate for a pure-function test). Manual check:
`npm run dev`, play one UFOV session (`#exercise/ufov-training/1`) on a fresh
profile, open Perfil — the Velocidade axis (not Memória) must be non-zero.

## Done criteria

- [ ] `grep -n "AXIS_EXERCISES" src/ui/dashboard.js` returns matches
- [ ] `grep -n "avg(\['memory', 'advanced'\])" src/ui/dashboard.js` returns nothing
- [ ] `npm run build` exits 0
- [ ] Only `src/ui/dashboard.js` was modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- The `values` excerpt doesn't match the live file.
- `Storage.getAllScores()` does not exist or returns a different shape than
  `{ [exerciseId]: array }`.
- An exercise id listed above doesn't exist in `src/exercises/` or
  `src/musical/` (ids may have been renamed since planning).

## Maintenance notes

- **When adding a new exercise, its id must be added to `AXIS_EXERCISES`** —
  otherwise it silently won't show on the radar. Reviewers should check this
  on any PR that adds an exercise.
- Old `categoryStats.advanced` data is intentionally no longer displayed; the
  per-exercise scores table has the same history, so nothing is lost.
