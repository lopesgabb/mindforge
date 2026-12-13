/**
 * Matrizes 3 × 3 no estilo das matrizes progressivas: cada linha e cada coluna
 * seguem regras, e a peça do canto (índice 8) falta. Puro e testável.
 */
import { SHAPES, FILLS } from '../ui/figures.js';
import { itemKey } from './sequences.js';

function pick(list, n, rng) {
    const copy = [...list];
    const out = [];
    while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
    return out;
}

// Quadrado latino: cada valor aparece uma vez por linha e por coluna.
const latin = (vals, shift) => (r, c) => vals[(c + r * shift) % 3];

const BUILDERS = {
    1: [
        (rng) => { const s = pick(SHAPES, 3, rng), f = pick(FILLS, 3, rng);
            return { cell: (r, c) => ({ shape: s[r], fill: f[c], rot: 0, count: 1 }), why: 'Cada linha tem uma forma e cada coluna um preenchimento.' }; },
        (rng) => { const s = pick(SHAPES, 3, rng); const fill = pick(FILLS, 1, rng)[0];
            return { cell: (r, c) => ({ shape: s[r], fill, rot: 0, count: c + 1 }), why: 'A forma muda por linha e a quantidade cresce da esquerda para a direita.' }; }
    ],
    2: [
        (rng) => { const s = pick(SHAPES, 3, rng), f = pick(FILLS, 3, rng);
            return { cell: (r, c) => ({ shape: latin(s, 1)(r, c), fill: f[c], rot: 0, count: 1 }), why: 'As três formas aparecem uma vez em cada linha, e cada coluna tem um preenchimento.' }; },
        (rng) => { const s = pick(SHAPES, 3, rng); const n = pick([1, 2, 3], 3, rng);
            return { cell: (r, c) => ({ shape: s[r], fill: 'solid', rot: 0, count: latin(n, 1)(r, c) }), why: 'Cada linha tem uma forma, e as quantidades 1, 2 e 3 aparecem uma vez em cada linha.' }; },
        (rng) => { const shape = pick(['triangle', 'arch'], 1, rng)[0], f = pick(FILLS, 3, rng);
            return { cell: (r, c) => ({ shape, fill: f[r], rot: c * 90, count: 1 }), why: 'Cada linha tem um preenchimento, e a figura gira um quarto de volta por coluna.' }; }
    ],
    3: [
        (rng) => { const s = pick(SHAPES, 3, rng), f = pick(FILLS, 3, rng);
            return { cell: (r, c) => ({ shape: latin(s, 1)(r, c), fill: latin(f, 2)(r, c), rot: 0, count: 1 }), why: 'Formas e preenchimentos aparecem uma vez em cada linha, cada um num giro diferente.' }; },
        (rng) => { const s = pick(SHAPES, 3, rng), n = pick([1, 2, 3], 3, rng);
            return { cell: (r, c) => ({ shape: latin(s, 1)(r, c), fill: 'solid', rot: 0, count: latin(n, 2)(r, c) }), why: 'Formas e quantidades se distribuem sem repetir em nenhuma linha ou coluna.' }; },
        (rng) => { const shape = pick(['triangle', 'arch'], 1, rng)[0], f = pick(FILLS, 3, rng);
            return { cell: (r, c) => ({ shape, fill: latin(f, 1)(r, c), rot: (r + c) * 90, count: 1 }), why: 'Os preenchimentos não se repetem na linha, e a figura gira um quarto de volta a cada casa.' }; }
    ]
};

export function matrixTier(level) {
    const l = Math.max(1, Math.min(20, Math.round(Number(level) || 1)));
    return l <= 6 ? 1 : l <= 13 ? 2 : 3;
}

/** { grid (9 itens, o último é a resposta), answer, options (6), why }. */
export function generateMatrix(tier, rng = Math.random) {
    const list = BUILDERS[tier] || BUILDERS[1];
    const { cell, why } = list[Math.floor(rng() * list.length)](rng);
    const grid = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const it = cell(r, c);
        grid.push({ ...it, rot: it.rot % 360 });
    }
    const answer = grid[8];
    const used = (k) => [...new Set(grid.map(g => g[k]))];
    const wrong = new Map();
    const add = (it) => { const k = itemKey(it); if (k !== itemKey(answer)) wrong.set(k, it); };
    used('shape').forEach(shape => add({ ...answer, shape }));
    used('fill').forEach(fill => add({ ...answer, fill }));
    used('count').forEach(count => add({ ...answer, count }));
    used('rot').forEach(rot => add({ ...answer, rot }));
    // Peças que já estão na matriz enganam quem copia a vizinha.
    grid.slice(0, 8).forEach(add);
    FILLS.forEach(fill => add({ ...answer, fill }));
    const distract = pick([...wrong.values()], 5, rng);
    const options = pick([answer, ...distract], distract.length + 1, rng);
    return { grid, answer, options, why };
}
