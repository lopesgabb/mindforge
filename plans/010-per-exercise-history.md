# Plan 010: Show per-exercise score history on the Profile page

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: This repo is NOT a git repository. Compare the
> "Current state" excerpts below against the live code. If they don't match,
> treat it as a STOP condition. NOTE: if plan 008 already landed, the profile
> renderer lives in `src/ui/pages/profile.js`; adjust paths and proceed.

## Status

- **Priority**: P3
- **Effort**: M
- **Risk**: LOW
- **Depends on**: none (pairs well after 004; see drift note about 008)
- **Category**: direction
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

The Profile page shows only global aggregates (total exercises, accuracy,
streak). The per-attempt data already sits in IndexedDB (`db.scores`, capped
at 100 rows per exercise) but is never shown. Users training a specific
skill (e.g. Dual N-Back) can't see whether they're improving — the core
feedback loop of a training app. This adds a "Histórico por Exercício"
section: per exercise, attempt count, best score, and a mini bar-trend of
the last 10 scores, using plain HTML/CSS (no chart library).

## Current state

- `src/data/storage.js:171-179` — `getAllScores()` returns
  `{ [exerciseId]: [{ id, exerciseId, score, difficulty, time, date }, ...] }`
  (insertion order = chronological; `date` is an ISO string).
- `src/main.js:780-857` — `renderProfile(container)` builds the page; the
  "Calendário de Atividade" card ends at line 848 (`</div>` after
  `streak-calendar`), and the action buttons block starts at line 850. The
  new section goes between them.
- Exercise metadata (name, icon) lives on the exercise objects; build a
  lookup via `getAllExercises()` (`src/main.js:904-910`), which flattens
  `Exercises` from `src/exercises/index.js`.
- The sleep page's hand-rolled bar chart is the styling exemplar:
  `src/mindfulness/sleep.js:107-118` (flex row of divs with inline
  height %). Match that pattern.
- Card/section conventions: `<h3 class="section-title">` + `<div
  class="glass-card">` (see the Habilidades section, `src/main.js:834-839`).

## Commands you will need

| Purpose   | Command                      | Expected on success |
|-----------|------------------------------|---------------------|
| Syntax    | `node --check src/main.js`   | exit 0, no output   |
| Build     | `npm run build`              | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope**:
- `src/main.js` (or `src/ui/pages/profile.js` post-008) — the profile
  renderer only
- `css/style.css` — ONLY if a new class is strictly needed; prefer inline
  styles matching the sleep-chart exemplar

**Out of scope**:
- `src/data/storage.js` — no new queries; `getAllScores()` suffices.
- New routes/pages — this is a Profile section, not a new screen.
- Chart libraries — keep the dependency footprint at zero.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Load and shape the data

In `renderProfile`, alongside the existing data loads (lines 781-787), add:

```js
const allScores = await Storage.getAllScores();
const exerciseMeta = Object.fromEntries(getAllExercises().map(e => [e.id, e]));
const history = Object.entries(allScores)
    .filter(([id, scores]) => exerciseMeta[id] && scores.length > 0)
    .map(([id, scores]) => ({
        id,
        name: exerciseMeta[id].name,
        icon: exerciseMeta[id].icon,
        count: scores.length,
        best: Math.max(...scores.map(s => Number(s.score) || 0)),
        last10: scores.slice(-10).map(s => Math.max(0, Math.min(100, Number(s.score) || 0)))
    }))
    .sort((a, b) => b.count - a.count);
```

**Verify**: `node --check src/main.js` → exit 0

### Step 2: Render the section

Between the activity-calendar card and the action buttons, add (only when
`history.length > 0`):

```js
${history.length > 0 ? `
    <h3 class="section-title" style="animation: fadeInUp 0.78s ease;">Histórico por Exercício</h3>
    <div class="glass-card" style="margin-bottom: var(--sp-xl); animation: fadeInUp 0.8s ease;">
        <div style="display:flex; flex-direction:column; gap: var(--sp-md);">
            ${history.map(h => `
                <div style="display:flex; align-items:center; gap: var(--sp-md);">
                    <span style="font-size:1.3rem; flex-shrink:0;">${h.icon}</span>
                    <div style="flex:1; min-width:0;">
                        <div style="font-size:var(--fs-sm); font-weight:600;">${h.name}</div>
                        <div style="font-size:var(--fs-xs); color:var(--text-muted);">${h.count} sessõe${h.count !== 1 ? 's' : ''} • Melhor: ${h.best}</div>
                    </div>
                    <div style="display:flex; align-items:flex-end; gap:2px; height:28px; flex-shrink:0;">
                        ${h.last10.map(s => `<div style="width:5px; height:${Math.max(8, s)}%; background:${s >= 70 ? 'var(--green-400)' : s >= 40 ? 'var(--amber-400)' : 'var(--red-400)'}; border-radius:1px;"></div>`).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    </div>
` : ''}
```

Note: exercise `name`/`icon` come from source code constants, not user
input — no escaping needed (matches how the rest of the profile template
treats them).

**Verify**: `node --check src/main.js` → exit 0

### Step 3: Build and visual check

**Verify**: `npm run build` → exit 0. Then `npm run dev`, play 2-3 different
exercises, open Perfil: the section lists them, ordered by session count,
with colored trend bars; a fresh profile shows no section at all.

## Test plan

Manual (step 3). If plan 007 has landed, optionally extract the
data-shaping of step 1 into a pure helper and unit-test count/best/last10
on a fixture array — optional, not a done criterion.

## Done criteria

- [ ] `grep -n "Histórico por Exercício" src/main.js` (or profile.js) returns 1 match
- [ ] `npm run build` exits 0
- [ ] Fresh profile (no scores) renders Profile without the section and without console errors
- [ ] `plans/README.md` status row updated

## STOP conditions

- `getAllScores()` returns a different shape than documented.
- The profile template's structure around lines 841-855 doesn't match the
  described anchor points.

## Maintenance notes

- `addScore` caps history at 100 rows/exercise (`storage.js:162-168`) — the
  trend will always have data to draw from but never unbounded growth.
- If exercise ids are ever renamed, old rows orphan silently (filtered out
  by the `exerciseMeta[id]` check) — acceptable, but a migration would
  preserve history.
