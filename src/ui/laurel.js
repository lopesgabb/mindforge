/** Coroa de louros com a nota no meio, usada nas telas de resultado. */
import { EFFORT_ZONE } from '../training/load.js';

function leaves() {
    const out = [];
    for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
            const angle = 110 + i * 21;
            const rad = (angle * Math.PI) / 180;
            const cx = 110 + 92 * Math.cos(rad) * -side;
            const cy = 100 + 92 * Math.sin(rad);
            const rot = angle * -side + 90 * side;
            out.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="10" ry="4" transform="rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
        }
    }
    return out.join('');
}

const LEAVES = leaves();

export function laurelScore(score) {
    const safe = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
    return `
        <svg class="results-laurel" width="220" height="200" viewBox="0 0 220 200" role="img" aria-label="Nota ${safe} de 100">
            <g fill="none" stroke="currentColor" stroke-width="1.1">
                <path d="M78.5 186.5 A92 92 0 0 1 58.6 23.7"/><path d="M141.5 186.5 A92 92 0 0 0 161.4 23.7"/>
                ${LEAVES}
            </g>
            <text x="110" y="122" text-anchor="middle" class="laurel-score">${safe}</text>
            <text x="110" y="148" text-anchor="middle" class="laurel-of">DE 100</text>
        </svg>`;
}

/** Faixa em que a nota caiu, nas palavras do treino de carga. */
export function scoreZone(score) {
    if (score > EFFORT_ZONE.max) return 'Acima da zona: a carga sobe';
    if (score >= EFFORT_ZONE.min) return 'Zona de esforço';
    return 'Abaixo da zona: a carga alivia';
}
