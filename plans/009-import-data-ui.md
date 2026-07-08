# Plan 009: Add an "Importar Dados" flow to the Profile page

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: This repo is NOT a git repository. Compare the
> "Current state" excerpts below against the live code. If they don't match,
> treat it as a STOP condition. NOTE: if plan 008 already landed, the profile
> code lives in `src/ui/pages/profile.js` instead of `src/main.js` — same
> code, different file; adjust paths and proceed.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none (but see drift note about plan 008)
- **Category**: dx / feature
- **Planned at**: not a git repo, 2026-06-11

## Why this matters

The storage layer ships a complete, validated `importData()`
(`src/data/storage.js:289-323`) but no UI calls it. Users can export a
backup yet have no way to restore it — the backup button is a one-way door.
This plan closes the loop with an import button next to the existing export.

## Current state

- `src/data/storage.js:289-323` — `importData(data)`: validates shape,
  filters keyval to known keys, normalizes profile name, validates scores
  and daily rows, `bulkPut`s everything. Throws `Error('Backup inválido.')`
  on non-object input.
- `src/main.js:850-855` — the Profile action buttons:

```html
<button class="btn btn-secondary btn-block" id="rename-btn" ...><i class="ph ph-pencil-simple"></i> Alterar Nome</button>
<button class="btn btn-ghost btn-block" id="export-btn" ...><i class="ph ph-package"></i> Exportar Dados</button>
<button class="btn btn-danger btn-block" id="reset-btn"><i class="ph ph-trash"></i> Resetar Tudo</button>
```

- `src/main.js:874-883` — the export handler (Blob + temporary `<a>`
  download). The import handler should mirror this style.
- `src/main.js:95-119` — `showConfirmModal({title, message, confirmText,
  danger})` returns a Promise<boolean>; use it for the overwrite warning.
- Reset handler (`src/main.js:885-896`) ends with `location.reload()` —
  follow the same pattern after a successful import.

## Commands you will need

| Purpose   | Command                      | Expected on success |
|-----------|------------------------------|---------------------|
| Syntax    | `node --check src/main.js`   | exit 0, no output   |
| Build     | `npm run build`              | exit 0              |

(Run from the repo root: `/Users/user/Documents/app qi`.)

## Scope

**In scope**:
- `src/main.js` (or `src/ui/pages/profile.js` post-plan-008) — button +
  handler only

**Out of scope**:
- `src/data/storage.js` — `importData` is already validated; do not change it.
- Merge semantics: `importData` uses `bulkPut` (upsert). Do NOT build a
  "replace everything" or diff/merge UI in this plan.

## Git workflow

Not a git repository — edit in place.

## Steps

### Step 1: Add the button

In the Profile action-button block (excerpt above), insert between export
and reset:

```html
<button class="btn btn-ghost btn-block" id="import-btn" style="margin-bottom: var(--sp-sm);"><i class="ph ph-upload-simple"></i> Importar Dados</button>
```

**Verify**: `node --check src/main.js` → exit 0

### Step 2: Add the handler

After the export handler, add:

```js
container.querySelector('#import-btn').addEventListener('click', async () => {
    const confirmed = await showConfirmModal({
        title: 'Importar dados',
        message: 'Os dados do arquivo serão mesclados com o progresso atual deste dispositivo. Registros com a mesma data ou ID serão sobrescritos.',
        confirmText: 'Escolher arquivo'
    });
    if (!confirmed) return;

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'application/json,.json';
    fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        if (!file) return;
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            await Storage.importData(data);
            location.reload();
        } catch (error) {
            console.error('Import failed', error);
            await showConfirmModal({
                title: 'Falha na importação',
                message: 'O arquivo não é um backup válido do MindForge.',
                confirmText: 'OK'
            });
        }
    });
    fileInput.click();
});
```

**Verify**: `node --check src/main.js` → exit 0

### Step 3: Build

**Verify**: `npm run build` → exit 0

## Test plan

Manual round-trip: `npm run dev` → Profile → "Exportar Dados" (saves
`mindforge_backup_<date>.json`) → "Resetar Tudo" → set up a fresh profile →
"Importar Dados" → pick the file → app reloads with the original name, XP,
and streak. Also test the failure path: import a non-JSON file → the
"Falha na importação" modal appears, no reload, console shows the caught
error only.

## Done criteria

- [ ] `grep -n "import-btn" src/main.js` (or profile.js) returns ≥ 2 matches (markup + handler)
- [ ] `npm run build` exits 0
- [ ] Only the profile-page file was modified
- [ ] `plans/README.md` status row updated

## STOP conditions

- `Storage.importData` doesn't exist or its signature changed.
- The profile action-button block can't be found in either `src/main.js` or
  `src/ui/pages/profile.js`.

## Maintenance notes

- `importData` upserts (merge). If users ever ask for "restore = replace",
  that needs a `clearAll()` first — deliberate product decision, not a bug.
- The success path reloads the page, mirroring the reset flow; if a
  non-reloading UX is wanted later, re-render Profile instead.
