# Plan 012: Show an offline indicator banner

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

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: direction
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

The app is a PWA (`vite-plugin-pwa`, `registerType: 'autoUpdate'`) and works
fully offline — but never says so. Users who lose connectivity get no signal
that the app is still safe to use, and PWA install reviews often flag the
missing affordance. A small banner on `online`/`offline` events completes
the offline story for near-zero cost. All data is local (IndexedDB), so
nothing actually breaks offline — the banner is purely informational.

## Current state

- `src/main.js:121-141` — `init()` registers global listeners
  (`hashchange`, delegated `click`); the connectivity listeners belong in
  the same place.
- `index.html` — `#app` wraps the whole UI; the banner should be appended to
  `document.body` so it floats above everything, like the modal overlays
  created by `createModal` (`src/main.js:54-63`).
- `css/style.css` — global stylesheet; existing fixed-position exemplar is
  `.bottom-nav`. CSS custom properties in use include `--bg-secondary`,
  `--text-secondary`, `--fs-xs`, `--sp-sm` (verify with
  `grep -n "\-\-bg-secondary\|\-\-fs-xs" css/style.css | head -5` before
  using; substitute the file's actual tokens if these don't exist).

## Commands you will need

| Purpose   | Command                      | Expected on success |
|-----------|------------------------------|---------------------|
| Syntax    | `node --check src/main.js`   | exit 0, no output   |
| Build     | `npm run build`              | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope**:
- `src/main.js` — listener wiring + banner element
- `css/style.css` — one new class block

**Out of scope**:
- `vite.config.js` / service-worker behavior — caching already works.
- Retry/sync logic — there is no server; nothing to sync.
- `index.html` — the banner is created from JS, not static markup.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Add the banner styles

Append to `css/style.css`:

```css
/* Offline indicator */
.offline-banner {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 200;
    padding: 6px 12px;
    text-align: center;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    background: rgba(245, 158, 11, 0.15);
    border-bottom: 1px solid rgba(245, 158, 11, 0.35);
    backdrop-filter: blur(8px);
    transform: translateY(-100%);
    transition: transform 0.3s ease;
}
.offline-banner.visible {
    transform: translateY(0);
}
```

(If `--fs-xs`/`--text-secondary` don't exist in this stylesheet, use the
closest existing tokens found via the grep in "Current state".)

**Verify**: `npm run build` → exit 0

### Step 2: Wire the listeners

In `src/main.js`, add a function near `init()`:

```js
function setupOfflineIndicator() {
    const banner = document.createElement('div');
    banner.className = 'offline-banner';
    banner.innerHTML = '<i class="ph ph-wifi-slash"></i> Sem conexão — seu progresso continua sendo salvo neste dispositivo';
    document.body.appendChild(banner);

    const update = () => banner.classList.toggle('visible', !navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
}
```

Call `setupOfflineIndicator();` inside `init()`, next to the existing
`window.addEventListener('hashchange', handleRoute);` line.

**Verify**: `node --check src/main.js` → exit 0

### Step 3: Build

**Verify**: `npm run build` → exit 0

## Test plan

Manual: `npm run dev` → open the app → DevTools > Network > throttle
"Offline" → the amber banner slides in at the top; play an exercise to
confirm nothing else degrades; switch back to "No throttling" → banner
slides out. Also confirm the banner does not overlap the modal dialogs
(open "Resetar Tudo" confirm while offline).

## Done criteria

- [ ] `grep -n "offline-banner" css/style.css src/main.js` returns matches in both files
- [ ] `npm run build` exits 0
- [ ] Only `src/main.js` and `css/style.css` were modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- `init()` no longer matches the structure described (plan 008 landed and
  moved boot code) — put the call in whatever module now owns boot, but if
  that module isn't obvious, report instead of guessing.

## Maintenance notes

- `navigator.onLine` is a coarse signal (it can report online behind a
  captive portal) — acceptable for an informational banner; do not build
  logic on top of it.
- If a top app bar is ever added, the banner's `z-index: 200` and fixed
  positioning will need coordination with it.
