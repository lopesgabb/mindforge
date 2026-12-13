import { describe, it, expect } from 'vitest';
import { INTRUSO } from './intruso.js';
import { generateSequence, sequenceTier, itemKey } from './sequences.js';
import { memoryCardsParams, quickMatchParams, oddFinderParams, levelForDifficulty } from '../training/params.js';

describe('banco do Intruso', () => {
    it('cada grupo tem membros suficientes e intrusos fora do grupo', () => {
        for (const g of INTRUSO) {
            expect(g.members.length).toBeGreaterThanOrEqual(4);
            expect(g.intruders.length).toBeGreaterThan(0);
            for (const i of g.intruders) {
                expect(g.members).not.toContain(i.word);
                expect(i.why.length).toBeGreaterThan(5);
            }
        }
    });
    it('cobre os três níveis', () => {
        expect(new Set(INTRUSO.map(g => g.tier))).toEqual(new Set([1, 2, 3]));
    });
});

describe('Sequência Visual', () => {
    it('gera 4 opções distintas com a resposta entre elas', () => {
        for (const tier of [1, 2, 3]) {
            for (let n = 0; n < 200; n++) {
                const r = generateSequence(tier);
                const keys = r.options.map(itemKey);
                expect(new Set(keys).size).toBe(4);
                expect(keys).toContain(itemKey(r.answer));
                expect(r.seq.length).toBeGreaterThanOrEqual(3);
                expect(r.why).toBeTruthy();
            }
        }
    });
    it('faixas por carga', () => {
        expect(sequenceTier(1)).toBe(1);
        expect(sequenceTier(10)).toBe(2);
        expect(sequenceTier(20)).toBe(3);
    });
});

describe('parâmetros por carga', () => {
    it('ficam mais exigentes ao subir a carga', () => {
        expect(memoryCardsParams(20).pairs).toBeGreaterThan(memoryCardsParams(1).pairs);
        expect(memoryCardsParams(20).peekMs).toBeLessThan(memoryCardsParams(1).peekMs);
        expect(quickMatchParams(20).length).toBeGreaterThan(quickMatchParams(1).length);
        expect(oddFinderParams(20).gridSize).toBeGreaterThan(oddFinderParams(1).gridSize);
        expect([1, 2, 3].map(levelForDifficulty)).toEqual([3, 10, 17]);
    });
});

import { generateMatrix } from './matrices.js';
describe('Matriz de Padrões', () => {
    it('resposta única entre opções distintas', () => {
        for (const tier of [1, 2, 3]) for (let n = 0; n < 200; n++) {
            const m = generateMatrix(tier);
            const keys = m.options.map(itemKey);
            expect(new Set(keys).size).toBe(keys.length);
            expect(keys.length).toBeGreaterThanOrEqual(4);
            expect(keys.filter(k => k === itemKey(m.answer)).length).toBe(1);
        }
    });
});

import { ANALOGIAS } from './analogias.js';
describe('banco das Analogias', () => {
    it('cada item tem 3 erradas diferentes da resposta e uma relação', () => {
        for (const q of ANALOGIAS) {
            expect(q.wrongs).toHaveLength(3);
            expect(q.wrongs).not.toContain(q.answer);
            expect(new Set(q.wrongs).size).toBe(3);
            expect(q.rel).toBeTruthy();
        }
    });
    it('tem itens suficientes em cada nível', () => {
        for (const t of [1, 2, 3]) expect(ANALOGIAS.filter(q => q.tier === t).length).toBeGreaterThanOrEqual(8);
    });
});

import { generateNumSeq } from './numseq.js';
describe('Sequência Numérica', () => {
    it('4 opções distintas, resposta presente, lacuna única', () => {
        for (const tier of [1, 2, 3]) for (let n = 0; n < 300; n++) {
            const q = generateNumSeq(tier);
            expect(new Set(q.options).size).toBe(4);
            expect(q.options).toContain(q.answer);
            expect(q.shown.filter(x => x === null)).toHaveLength(1);
            expect(q.why).toBeTruthy();
        }
    });
});

import { randomPolyomino, isChiral } from './polyomino.js';
describe('peças da Rotação Mental', () => {
    it('saem com o tamanho pedido e sempre assimétricas', () => {
        for (const n of [5, 6, 7]) for (let k = 0; k < 200; k++) {
            const c = randomPolyomino(n);
            expect(c).toHaveLength(n);
            expect(isChiral(c)).toBe(true);
        }
    });
});
