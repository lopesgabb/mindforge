# Plan 008: Split the 925-line main.js into router, modals, and page modules

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: This repo is NOT a git repository. Compare the
> "Current state" inventory below against the live `src/main.js`. If function
> names or line counts differ wildly, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: MED
- **Depends on**: plans/007-establish-test-baseline.md (safety net), and
  should land AFTER plans 001-005 (they edit files this plan moves — doing
  them first avoids conflicts)
- **Category**: tech-debt
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

`src/main.js` is 925 lines mixing routing, 8+ page renderers, modal helpers,
HTML escaping, category metadata, and boot logic. Every feature touches this
file, increasing merge pain and the blast radius of any edit. Splitting it
into focused modules makes each page independently editable and unlocks
testing of the modal/category helpers.

## Current state

`src/main.js` inventory (all in one file today):

| Lines (approx) | Symbol | Role |
|---|---|---|
| 19-29 | `escapeHTML` | HTML escaping |
| 31-39 | `CATEGORIES` | category metadata map |
| 41 | `DISCLAIMER` | legal text constant |
| 43-46 | `normalizeDifficulty` | input sanitizer |
| 48-52 | `navigateTo` | hash navigation helper |
| 54-119 | `createModal`, `showTextInputModal`, `showConfirmModal` | modal system |
| 121-169 | `init`, `showSetup`, `showApp` | boot |
| 171-221 | `handleRoute`, `updateNav`, `getContainer` | router |
| 224-296 | `renderHome` | home page |
| 299-445 | `renderDaily`, `renderDailyExerciseList`, `launchDailyExercise`, `renderDailyCompleted` | daily challenge pages |
| 448-544 | `renderTrain`, `renderCategoryExercises`, `showDifficultyPicker` | training pages |
| 547-608 | `renderExercise`, `showExerciseResults` | exercise host page |
| 611-682 | `renderBody`, `renderHIIT` | body pages |
| 685-771 | `renderMind`, `renderBreathing`, `renderSleep` | mind pages |
| 774-897 | `renderDashboard`, `renderProfile` | profile pages |
| 900-919 | `findExercise`, `getAllExercises`, `formatTime` | helpers |
| 922-924 | DOMContentLoaded boot |

Existing module conventions: ES modules, namespace imports
(`import * as Storage from './data/storage.js'`), one folder per domain
(`core/`, `data/`, `exercises/`, `ui/`, `mindfulness/`, `musical/`,
`physical/`). `src/ui/` already exists (contains `dashboard.js`).

## Commands you will need

| Purpose   | Command                | Expected on success |
|-----------|------------------------|---------------------|
| Tests     | `npm test`             | exit 0 (from plan 007) |
| Build     | `npm run build`        | exit 0              |
| Syntax    | `node --check <file>`  | exit 0 per new file |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope**:
- `src/main.js` (shrinks to boot + router)
- New files: `src/ui/modals.js`, `src/ui/categories.js`,
  `src/ui/pages/home.js`, `src/ui/pages/daily.js`, `src/ui/pages/train.js`,
  `src/ui/pages/exercise.js`, `src/ui/pages/body.js`, `src/ui/pages/mind.js`,
  `src/ui/pages/profile.js`
- `index.html` ONLY if the script src path must change (it must not — keep
  `src/main.js` as the entry point)

**Out of scope**:
- ANY behavior change. This is a pure move-and-rewire refactor: same HTML
  strings, same event wiring, same timings. Resist drive-by fixes.
- `src/exercises/**`, `src/data/storage.js`, `src/core/**` — untouched.
- CSS.

## Git workflow

Not a git repository. STRONGLY recommended before starting: copy the file
(`cp src/main.js src/main.js.bak`) so you can diff behavior; DELETE the .bak
before finishing.

## Steps

Move one cluster at a time; after each step the app must build.

### Step 1: Extract shared UI helpers

Create `src/ui/modals.js` exporting `createModal`, `showTextInputModal`,
`showConfirmModal`, and `escapeHTML` (move it here — modals are its main
consumer; re-export or import it in pages that need it).
Create `src/ui/categories.js` exporting `CATEGORIES`, `DISCLAIMER`,
`normalizeDifficulty`, `findExercise`, `getAllExercises`, `formatTime`
(the seconds-based one from main.js:912-919 — name it `formatDuration` to
avoid colliding with `core/utils.js`'s ms-based `formatTime`; update its
call sites in the profile page accordingly).
`findExercise`/`getAllExercises` need `import { Exercises } from
'../exercises/index.js'`.

In `src/main.js`, import these and delete the moved code.

**Verify**: `npm run build` → exit 0

### Step 2: Extract page modules one by one

For each cluster in the inventory table, create the page module under
`src/ui/pages/` exporting its render functions, moving the code verbatim.
Each module imports what it uses (`Storage`, `Levels`, `Daily`, `Dashboard`,
`Exercises`, modals, categories). Order (build must pass after each):

1. `home.js` (`renderHome`)
2. `train.js` (`renderTrain`, `renderCategoryExercises`, `showDifficultyPicker`)
3. `exercise.js` (`renderExercise`, `showExerciseResults`)
4. `daily.js` (the 4 daily functions)
5. `body.js` (`renderBody`, `renderHIIT`)
6. `mind.js` (`renderMind`, `renderBreathing`, `renderSleep`)
7. `profile.js` (`renderProfile`, `renderDashboard`)

Note cross-references: `showExerciseResults` re-calls `renderExercise`;
daily pages use `CATEGORIES` and `Levels`; profile uses modals +
`formatDuration` + `Dashboard`. Keep them within their modules.

**Verify after EACH module**: `npm run build` → exit 0

### Step 3: Slim main.js to boot + router

`src/main.js` keeps only: icon imports, `navigateTo`, `init`, `showSetup`,
`showApp`, `handleRoute`, `updateNav`, `getContainer`, the DOMContentLoaded
boot, and imports of the page modules. Target: under 250 lines.

**Verify**:
- `npm run build` → exit 0
- `wc -l src/main.js` → < 250

### Step 4: Full regression pass

**Verify**: `npm test` → exit 0. Then `npm run dev` and manually walk every
route: `#home`, `#daily` (play 1 exercise), `#train`,
`#train/memory`, `#exercise/memory-cards/1` (complete it),
`#body`, `#body/hiit`, `#mind`, `#mind/breathing`, `#mind/sleep`,
`#profile` (radar chart draws, rename works, export downloads). No console
errors on any route.

## Test plan

Existing `npm test` suites (plan 007) must stay green. No new unit tests
required — this is a structural move; the manual route walk in step 4 is the
characterization check. (Optional bonus: a unit test for
`normalizeDifficulty` in `src/ui/categories.js`.)

## Done criteria

- [ ] `wc -l src/main.js` < 250
- [ ] All 9 new modules exist and `node --check` passes on each
- [ ] `npm test` exits 0
- [ ] `npm run build` exits 0
- [ ] No `.bak` files remain (`find src -name "*.bak"` → nothing)
- [ ] `plans/README.md` status row updated

## STOP conditions

- `src/main.js` no longer matches the inventory (another plan or a human
  restructured it first).
- After two attempts a route renders blank or throws in console during the
  step-4 walk — report which route and the error rather than patching
  behavior.
- You find yourself wanting to change any HTML string or event timing —
  that's a behavior change; out of scope.

## Maintenance notes

- After this lands, plan 005's error handling and future page additions each
  touch one small module instead of the god file.
- Reviewers: diff each extracted module against the original line ranges —
  the bodies should be byte-identical except imports/exports and the
  `formatTime`→`formatDuration` rename.
- Circular-import risk is low (pages depend on helpers, never the reverse),
  but if Vite warns about cycles, check that no page imports `main.js`.
