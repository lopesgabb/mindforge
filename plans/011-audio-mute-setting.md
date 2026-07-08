# Plan 011: Add a global sound on/off setting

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
- **Depends on**: none (see drift note about 008)
- **Category**: direction
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

Dual N-Back speaks letters out loud via SpeechSynthesis and the musical
exercises play tones — with no way to silence any of it. Users in quiet
places (office, library, commute without headphones) simply can't train.
A single mute toggle in Profile, respected by the shared audio engine,
fixes this with one switch because ALL sound already routes through
`src/core/audio.js`.

## Current state

- `src/core/audio.js` — the only sound source in the app. Public
  sound-emitting functions: `playTone` (line 32), `playNote` (55),
  `playBeat` (63), `playSequence` (84), `speakLetter` (100),
  `playMetronomeTick` (116), `vibrate` (130). `playNote`, `playSequence`
  and `playMetronomeTick` delegate to `playTone`/`playBeat`; `speakLetter`
  uses SpeechSynthesis with a `playTone` fallback. Module-level state
  already exists (`let ctx = null;` line 6), so a `muted` flag fits the
  file's style.
- Consumers (do NOT need changes — they call through audio.js):
  `src/exercises/nback.js`, `src/musical/rhythm.js`, `src/musical/melody.js`,
  `src/mindfulness/breathing.js` (verify with
  `grep -rln "core/audio" src/`).
- `src/data/storage.js:249-258` — settings store:

```js
export async function getSettings() {
    return await getKV('settings', { difficulty: 1 });
}

export async function updateSettings(updates) {
    const settings = await getSettings();
    Object.assign(settings, updates);
    await setKV('settings', settings);
    return settings;
}
```

`Object.assign` merge means a new `sound` key needs no migration — absent
key = default.

- `src/main.js:121-141` — `init()` boots the app (excerpt in plan 005);
  the mute flag must be loaded here before any exercise can run.
- `src/main.js:850-855` — Profile action buttons (excerpt in plan 009);
  the toggle goes above them.

## Commands you will need

| Purpose   | Command                          | Expected on success |
|-----------|----------------------------------|---------------------|
| Syntax    | `node --check src/core/audio.js` | exit 0, no output   |
| Build     | `npm run build`                  | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope**:
- `src/core/audio.js` — mute flag + guards
- `src/main.js` (or `src/ui/pages/profile.js` post-008) — boot load +
  Profile toggle

**Out of scope**:
- Exercise files — they must keep calling audio functions unconditionally;
  the engine decides.
- `vibrate()` — haptics are not sound; leave unmuted (deliberate).
- Per-category volume / volume slider — single boolean only.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Add the mute flag to the audio engine

In `src/core/audio.js`, after `let ctx = null;`:

```js
let muted = false;

export function setMuted(value) {
    muted = Boolean(value);
    if (muted && window.speechSynthesis) window.speechSynthesis.cancel();
}

export function isMuted() {
    return muted;
}
```

Then add an early return to the three entry points that emit sound directly:

- `playTone`: first line `if (muted) return;`
- `playBeat`: first line `if (muted) return;`
- `speakLetter`: first line `if (muted) return;`

(`playNote`, `playSequence`, `playMetronomeTick` delegate to the above —
no change. `playSequence`'s returned Promise still resolves on schedule
because its `setTimeout` chain runs regardless; exercise pacing is
unaffected.)

**Verify**: `node --check src/core/audio.js` → exit 0

### Step 2: Load the setting at boot

In `src/main.js`: add `import * as Audio from './core/audio.js';` to the
import block, and in `init()` after storage is ready (right after the
`await Storage.initStorage();` line / its try block from plan 005):

```js
const settings = await Storage.getSettings();
Audio.setMuted(settings.sound === false);
```

(Default ON: only an explicit `sound: false` mutes.)

**Verify**: `node --check src/main.js` → exit 0

### Step 3: Add the toggle to Profile

In `renderProfile`, load settings alongside the other data
(`const settings = await Storage.getSettings();`), and render above the
action buttons (before the rename button):

```html
<button class="btn btn-secondary btn-block" id="sound-btn" style="margin-bottom: var(--sp-sm);">
    ${settings.sound === false ? '<i class="ph ph-speaker-slash"></i> Som: Desligado' : '<i class="ph ph-speaker-high"></i> Som: Ligado'}
</button>
```

Handler, next to the existing button handlers:

```js
container.querySelector('#sound-btn').addEventListener('click', async () => {
    const current = await Storage.getSettings();
    const next = current.sound === false;   // toggling back on?
    await Storage.updateSettings({ sound: next });
    Audio.setMuted(!next);
    await renderProfile(container);
});
```

**Verify**: `node --check src/main.js` → exit 0

### Step 4: Build

**Verify**: `npm run build` → exit 0

## Test plan

Manual: `npm run dev` →
1. Profile shows "Som: Ligado" by default; Dual N-Back
   (`#exercise/dual-nback/1`) speaks letters.
2. Toggle to "Desligado" → N-Back runs silently but gameplay timing is
   unchanged; melody exercise plays no tones.
3. Reload the app → setting persists (still Desligado).
4. Toggle back on → sound returns without reload.

If plan 007 landed, optional unit test: `setMuted(true); expect(isMuted()).toBe(true)` — audio emission itself isn't testable in jsdom.

## Done criteria

- [ ] `grep -n "setMuted\|isMuted" src/core/audio.js` shows both exports
- [ ] `grep -cn "if (muted) return;" src/core/audio.js` returns 3
- [ ] `npm run build` exits 0
- [ ] Only `src/core/audio.js` and the boot/profile file(s) were modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- A sound-emitting call site exists OUTSIDE `src/core/audio.js`
  (`grep -rn "AudioContext\|speechSynthesis\|new SpeechSynthesisUtterance" src/ --include="*.js"`
  returns files other than `core/audio.js`) — the single-engine assumption
  is false; report.
- The settings object shape differs from `{ difficulty: 1 }`.

## Maintenance notes

- The N-Back exercise depends on AUDIO for its "Som" stream — muting makes
  the letter visible-only (it already renders the letter on screen at
  `nback.js:138`), so the exercise stays playable. A reviewer may want a
  hint shown when muted; deferred as polish.
- If a volume slider is ever added, replace the boolean guard with a gain
  multiplier in `playTone`/`playBeat` instead of early returns.
