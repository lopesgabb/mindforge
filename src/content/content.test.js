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
