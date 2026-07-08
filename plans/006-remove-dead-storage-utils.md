# Plan 006: Remove the dead `utils` export from storage.js

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: This repo is NOT a git repository. Compare the
> "Current state" excerpt below against the live code. If it doesn't match,
> treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: tech-debt
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

`src/data/storage.js` ends with an exported `utils` object containing a
`shuffleArray` that duplicates `src/core/utils.js:5-12`. Nothing imports it
(verified: `grep -rn "Storage.utils" src/` returns nothing; all exercises
import shuffle from `../core/utils.js`). Duplicate implementations invite
divergence — someone fixes a bias bug in one copy and not the other.

## Current state

```js
// src/data/storage.js:325-334 (end of file)
export const utils = {
    shuffleArray(array) {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
};
```

The canonical copy lives at `src/core/utils.js:5-12` and is imported by all
exercises as `import * as utils from '../core/utils.js'`.

## Commands you will need

| Purpose   | Command                              | Expected on success |
|-----------|--------------------------------------|---------------------|
| Usage check | `grep -rn "utils" src/ \| grep -i "storage"` | no line shows `Storage.utils` or `{ utils }` imported from storage |
| Syntax    | `node --check src/data/storage.js`   | exit 0, no output   |
| Build     | `npm run build`                      | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope** (the only file you should modify):
- `src/data/storage.js`

**Out of scope**:
- `src/core/utils.js` — the canonical `shuffleArray` stays.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Re-verify the export is unused

**Verify**:
`grep -rn "from '../data/storage.js'\|from './data/storage.js'" src/ | head -20`
→ every import is `import * as Storage` (namespace import), and
`grep -rn "Storage\.utils" src/` → no matches.

### Step 2: Delete the block

Delete lines 325-334 of `src/data/storage.js` (the entire
`export const utils = {...};` block shown above), leaving `importData` as
the last export.

**Verify**: `node --check src/data/storage.js` → exit 0

### Step 3: Build

**Verify**: `npm run build` → exit 0

## Test plan

None needed beyond the build — pure dead-code removal with usage verified by
grep in step 1.

## Done criteria

- [ ] `grep -n "export const utils" src/data/storage.js` returns nothing
- [ ] `npm run build` exits 0
- [ ] Only `src/data/storage.js` was modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- Step 1's grep finds a real usage of `Storage.utils` (code drifted since
  planning) — report instead of deleting.

## Maintenance notes

- None. This closes the duplication; `src/core/utils.js` is the single
  shuffle implementation.
