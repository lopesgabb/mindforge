/**
 * Gerador da Sequência Visual: séries de figuras que seguem uma ou duas regras.
 * Puro (recebe o sorteio por parâmetro) para poder ser testado.
 * Item: { shape, fill, rot, count }.
 */
import { SHAPES, FILLS } from '../ui/figures.js';

const ROTATABLE = ['triangle', 'arch'];

export function itemKey(item) {
    return `${item.shape}:${item.fill}:${item.rot % 360}:${item.count}`;
}

function pickN(list, n, rng) {
    const copy = [...list];
    const out = [];
    while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
    return out;
}

const base = (shape, fill, rot = 0, count = 1) => ({ shape, fill, rot, count });

const RULES = {
    1: [
        (rng) => { // alterna duas figuras
            const [a, b] = pickN(SHAPES, 2, rng);
            const fill = FILLS[Math.floor(rng() * 2)];
            const seq = [0, 1, 0, 1, 0].map(i => base(i ? b : a, fill));
            return { seq: seq.slice(0, 4), answer: seq[4], why: 'As figuras se alternam.' };
        },
        (rng) => { // ciclo de três
            const shapes = pickN(SHAPES, 3, rng);
            const fill = FILLS[Math.floor(rng() * 2)];
            const seq = [0, 1, 2, 0, 1, 2].map(i => base(shapes[i], fill));
            return { seq: seq.slice(0, 5), answer: seq[5], why: 'Três figuras se repetem na mesma ordem.' };
        },
        (rng) => { // quantidade cresce
            const [shape] = pickN(SHAPES, 1, rng);
            const seq = [1, 2, 3, 4].map(c => base(shape, 'solid', 0, c));
            return { seq: seq.slice(0, 3), answer: seq[3], why: 'A cada passo entra mais uma figura.' };
        }
    ],
    2: [
        (rng) => { // gira 90°
            const [shape] = pickN(ROTATABLE, 1, rng);
            const fill = FILLS[Math.floor(rng() * FILLS.length)];
            const seq = [0, 90, 180, 270, 360].map(r => base(shape, fill, r));
            return { seq: seq.slice(0, 4), answer: seq[4], why: 'A figura gira um quarto de volta a cada passo.' };
        },
        (rng) => { // preenchimento em ciclo
            const [shape] = pickN(SHAPES, 1, rng);
            const order = pickN(FILLS, 3, rng);
            const seq = [0, 1, 2, 0, 1].map(i => base(shape, order[i]));
            return { seq: seq.slice(0, 4), answer: seq[4], why: 'O preenchimento muda sempre na mesma ordem.' };
        },
        (rng) => { // alterna figura e soma uma
            const [a, b] = pickN(SHAPES, 2, rng);
            const seq = [1, 2, 3, 4, 5].map((c, i) => base(i % 2 ? b : a, 'solid', 0, Math.min(c, 4)));
            return { seq: seq.slice(0, 3), answer: seq[3], why: 'As figuras se alternam e a quantidade sobe de um em um.' };
        }
    ],
    3: [
        (rng) => { // forma em ciclo de 3 e preenchimento em ciclo de 2
            const shapes = pickN(SHAPES, 3, rng);
            const fills = pickN(FILLS, 2, rng);
            const seq = [0, 1, 2, 3, 4, 5].map(i => base(shapes[i % 3], fills[i % 2]));
            return { seq: seq.slice(0, 5), answer: seq[5], why: 'A forma repete a cada três passos e o preenchimento a cada dois.' };
        },
        (rng) => { // gira e troca preenchimento
            const [shape] = pickN(ROTATABLE, 1, rng);
            const fills = pickN(FILLS, 3, rng);
            const seq = [0, 1, 2, 3, 4].map(i => base(shape, fills[i % 3], i * 90));
            return { seq: seq.slice(0, 4), answer: seq[4], why: 'Gira um quarto de volta e troca o preenchimento a cada passo.' };
        },
        (rng) => { // conta para baixo e gira meia volta
            const [shape] = pickN(ROTATABLE, 1, rng);
            const fill = FILLS[Math.floor(rng() * FILLS.length)];
            const seq = [4, 3, 2, 1].map((c, i) => base(shape, fill, i * 180, c));
            return { seq: seq.slice(0, 3), answer: seq[3], why: 'Sai uma figura a cada passo e o grupo vira de cabeça para baixo.' };
        }
    ]
};

function distractors(answer, seq, rng) {
    const out = new Map();
    const add = (item) => { const k = itemKey(item); if (k !== itemKey(answer) && !out.has(k)) out.set(k, item); };
    const otherFills = FILLS.filter(f => f !== answer.fill);
    const seqShapes = [...new Set(seq.map(s => s.shape))].filter(s => s !== answer.shape);
    otherFills.forEach(f => add({ ...answer, fill: f }));
    seqShapes.forEach(s => add({ ...answer, shape: s }));
    if (ROTATABLE.includes(answer.shape)) [90, 180, 270].forEach(r => add({ ...answer, rot: (answer.rot + r) % 360 }));
    [answer.count + 1, answer.count - 1].filter(c => c >= 1 && c <= 5).forEach(c => add({ ...answer, count: c }));
    SHAPES.filter(s => s !== answer.shape).forEach(s => add({ ...answer, shape: s }));
    return pickN([...out.values()], 3, rng);
}

/** Uma rodada: { seq, answer, options (4, embaralhadas), why }. */
export function generateSequence(tier, rng = Math.random) {
    const rules = RULES[tier] || RULES[1];
    const pool = tier > 1 && rng() < 0.25 ? RULES[tier - 1] : rules;
    const round = pool[Math.floor(rng() * pool.length)](rng);
    round.answer = { ...round.answer, rot: round.answer.rot % 360 };
    const options = pickN([round.answer, ...distractors(round.answer, round.seq, rng)], 4, rng);
    return { ...round, options };
}

export function sequenceTier(level) {
    const l = Math.max(1, Math.min(20, Math.round(Number(level) || 1)));
    return l <= 6 ? 1 : l <= 13 ? 2 : 3;
}
