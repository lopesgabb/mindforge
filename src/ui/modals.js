/**
 * MindForge - Modal System & UI Helpers
 */

export function escapeHTML(str) {
    return String(str ?? '').replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

export function createModal(contentHTML) {
    const overlay = document.createElement('div');
    overlay.className = 'modal';
    overlay.innerHTML = `
        <div class="modal-backdrop" data-modal-cancel></div>
        <div class="modal-content glass-card">${contentHTML}</div>
    `;
    document.body.appendChild(overlay);
    return overlay;
}

export function showTextInputModal({ title, label, value = '', maxLength = 40, confirmText = 'Salvar' }) {
    return new Promise(resolve => {
        const overlay = createModal(`
            <h3 style="font-family: var(--font-heading); font-weight: 700; margin-bottom: var(--sp-sm);">${escapeHTML(title)}</h3>
            <label for="modal-text-input" style="display:block; color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: var(--sp-sm);">${escapeHTML(label)}</label>
            <input id="modal-text-input" class="setup-input" type="text" maxlength="${maxLength}" value="${escapeHTML(value)}" autocomplete="off" style="margin-bottom: var(--sp-md);">
            <div style="display:flex; gap: var(--sp-sm);">
                <button class="btn btn-secondary btn-block" data-modal-cancel>Cancelar</button>
                <button class="btn btn-primary btn-block" data-modal-confirm>${escapeHTML(confirmText)}</button>
            </div>
        `);
        const input = overlay.querySelector('#modal-text-input');
        const cleanup = (result) => {
            overlay.remove();
            resolve(result);
        };

        overlay.querySelectorAll('[data-modal-cancel]').forEach(el => {
            el.addEventListener('click', () => cleanup(null));
        });
        overlay.querySelector('[data-modal-confirm]').addEventListener('click', () => cleanup(input.value));
        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') cleanup(input.value);
            if (event.key === 'Escape') cleanup(null);
        });
        input.focus();
        input.select();
    });
}

export function showConfirmModal({ title, message, confirmText = 'Confirmar', danger = false }) {
    return new Promise(resolve => {
        const overlay = createModal(`
            <h3 style="font-family: var(--font-heading); font-weight: 700; margin-bottom: var(--sp-sm);">${escapeHTML(title)}</h3>
            <p style="color: var(--text-secondary); font-size: var(--fs-sm); line-height: 1.5; margin-bottom: var(--sp-lg);">${escapeHTML(message)}</p>
            <div style="display:flex; gap: var(--sp-sm);">
                <button class="btn btn-secondary btn-block" data-modal-cancel>Cancelar</button>
                <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-block" data-modal-confirm>${escapeHTML(confirmText)}</button>
            </div>
        `);
        const cleanup = (result) => {
            overlay.remove();
            resolve(result);
        };

        overlay.querySelectorAll('[data-modal-cancel]').forEach(el => {
            el.addEventListener('click', () => cleanup(false));
        });
        overlay.querySelector('[data-modal-confirm]').addEventListener('click', () => cleanup(true));
        overlay.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') cleanup(false);
        });
        overlay.querySelector('[data-modal-confirm]').focus();
    });
}
