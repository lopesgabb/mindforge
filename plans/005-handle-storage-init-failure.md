# Plan 005: Show an error screen instead of an infinite splash when IndexedDB fails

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

`init()` awaits `Storage.initStorage()` (a Dexie/IndexedDB migration) with no
error handling. IndexedDB can reject: Firefox private windows, Safari
lockdown mode, storage quota exhaustion, or a corrupted DB. When it does, the
splash screen's fade-out never runs and the user stares at a frozen loading
bar forever, with no message and no recovery path.

## Current state

- `src/main.js` — app boot:

```js
// src/main.js:121-141
async function init() {
    await Storage.initStorage();
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        splash.style.animation = 'fadeOut 0.4s ease forwards';
        setTimeout(async () => {
            splash.classList.add('hidden');
            const profile = await Storage.getProfile();
            if (!profile) showSetup();
            else showApp();
        }, 400);
    }, 2000);

    window.addEventListener('hashchange', handleRoute);
    ...
}
```

If `initStorage()` throws, nothing after it runs.

- `src/main.js:19-29` — `escapeHTML()` helper exists in the same file (not
  needed here since the error message is static text, but know it exists).
- Styling conventions: full-screen panels use the `.splash` / `.setup`
  pattern in `index.html`; buttons use `btn btn-primary` classes. The
  existing splash markup is in `index.html` under `<div id="splash-screen">`.

## Commands you will need

| Purpose   | Command                      | Expected on success |
|-----------|------------------------------|---------------------|
| Syntax    | `node --check src/main.js`   | exit 0, no output   |
| Build     | `npm run build`              | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope** (the only file you should modify):
- `src/main.js`

**Out of scope**:
- `src/data/storage.js` — do not add retry/fallback logic to the storage
  layer in this plan.
- `index.html` / `css/style.css` — reuse existing classes; no new markup or
  CSS files.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Wrap boot in try/catch with a visible error state

Restructure `init()` so the storage call and the deferred profile load are
both guarded:

```js
async function init() {
    try {
        await Storage.initStorage();
    } catch (error) {
        console.error('Storage init failed', error);
        showFatalError();
        return;
    }
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        splash.style.animation = 'fadeOut 0.4s ease forwards';
        setTimeout(async () => {
            splash.classList.add('hidden');
            try {
                const profile = await Storage.getProfile();
                if (!profile) showSetup();
                else showApp();
            } catch (error) {
                console.error('Profile load failed', error);
                showFatalError();
            }
        }, 400);
    }, 2000);

    window.addEventListener('hashchange', handleRoute);
    document.addEventListener('click', (event) => {
        const navTarget = event.target.closest('[data-nav]');
        if (!navTarget) return;
        event.preventDefault();
        navigateTo(navTarget.dataset.nav);
    });
}
```

(The hashchange/click listeners stay exactly as in the current file —
preserve them verbatim.)

**Verify**: `node --check src/main.js` → exit 0

### Step 2: Add `showFatalError()`

Add this function near `showSetup()` (around line 143):

```js
function showFatalError() {
    const splash = document.getElementById('splash-screen');
    splash.classList.remove('hidden');
    splash.innerHTML = `
        <div class="splash-content">
            <div class="splash-icon"><i class="ph ph-warning-circle"></i></div>
            <h1 class="splash-title">Não foi possível carregar</h1>
            <p class="splash-subtitle">O armazenamento local está indisponível.
            Verifique se o navegador permite dados de sites (modo privado pode bloquear) e tente novamente.</p>
            <button class="btn btn-primary btn-lg" id="retry-boot">Tentar novamente</button>
        </div>
    `;
    splash.querySelector('#retry-boot').addEventListener('click', () => location.reload());
}
```

**Verify**: `node --check src/main.js` → exit 0

### Step 3: Build

**Verify**: `npm run build` → exit 0

## Test plan

No test infrastructure yet (plan 007). Manual checks:
1. Normal boot still works: `npm run dev`, app loads past splash. 
2. Failure path: in DevTools console run
   `const req = indexedDB.deleteDatabase('MindForgeDB')` then simulate by
   temporarily editing `initStorage` to `throw new Error('test')`, reload —
   the error screen with the "Tentar novamente" button must appear (revert
   the temporary throw afterwards).

## Done criteria

- [ ] `grep -n "showFatalError" src/main.js` returns ≥ 3 matches (definition + 2 call sites)
- [ ] `npm run build` exits 0
- [ ] Only `src/main.js` was modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- The `init()` excerpt doesn't match the live file (e.g. plan 008 already
  restructured `main.js` — in that case report and let the advisor refresh
  this plan).
- The build fails twice after a reasonable fix attempt.

## Maintenance notes

- If plan 008 (split main.js) lands later, `showFatalError` should move to
  the boot module alongside `init()`.
- Future improvement (out of scope): a degraded in-memory mode so the user
  can still play without persistence.
