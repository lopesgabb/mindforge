import { describe, test, expect } from 'vitest';
import { nextLevel, levelToDifficulty, applyResult, sanitizeLoads, describeChange, MAX_LEVEL } from './load.js';
import { nbackParams, sequenceStart, numberMemoryParams, ufovExposure, spanScore } from './params.js';

describe('nextLevel', () => {
    test('sobe rápido no começo e devagar depois', () => {
        expect(nextLevel(1, 95)).toBe(3);
        expect(nextLevel(8, 95)).toBe(9);
        expect(nextLevel(8, 86)).toBe(9);
    });
    test('fica na zona de esforço', () => {
        expect(nextLevel(8, 60)).toBe(8);
        expect(nextLevel(8, 84)).toBe(8);
    });
    test('desce quando pesa demais, sem passar dos limites', () => {
        expect(nextLevel(8, 40)).toBe(7);
        expect(nextLevel(1, 0)).toBe(1);
        expect(nextLevel(MAX_LEVEL, 100)).toBe(MAX_LEVEL);
    });
    test('ignora nota inválida', () => {
        expect(nextLevel(5, 'x')).toBe(5);
    });
});

test('levelToDifficulty divide os 20 níveis em 3 faixas', () => {
    expect([1, 7, 8, 14, 15, 20].map(levelToDifficulty)).toEqual([1, 1, 2, 2, 3, 3]);
});

test('applyResult guarda histórico curto, recorde e sessões', () => {
    let s;
    for (let i = 0; i < 20; i++) s = applyResult(s, 95);
    expect(s.level).toBe(MAX_LEVEL);
    expect(s.best).toBe(MAX_LEVEL);
    expect(s.sessions).toBe(20);
    expect(s.history).toHaveLength(10);
});

test('sanitizeLoads limpa backup ruim', () => {
    expect(sanitizeLoads([])).toBeNull();
    const clean = sanitizeLoads({ 'dual-nback': { level: 99, history: [{ score: 300 }] }, x: 'lixo' });
    expect(clean['dual-nback'].level).toBe(MAX_LEVEL);
    expect(clean['dual-nback'].history[0].score).toBe(100);
    expect(clean.x).toBeUndefined();
});

test('describeChange', () => {
    expect(describeChange(3, 4)).toMatch('subiu');
    expect(describeChange(4, 3)).toMatch('ajustada');
    expect(describeChange(4, 4)).toMatch('zona');
});

describe('parâmetros por nível', () => {
    test('N-Back vai de N=1 a N=5', () => {
        expect(nbackParams(1).startN).toBe(1);
        expect(nbackParams(5).startN).toBe(2);
        expect(nbackParams(20).startN).toBe(5);
        expect(nbackParams(20).interval).toBeLessThan(nbackParams(1).interval);
    });
    test('spans crescem com o nível', () => {
        expect(sequenceStart(1)).toBe(2);
        expect(sequenceStart(20)).toBe(8);
        expect(numberMemoryParams(1).startDigits).toBe(3);
        expect(numberMemoryParams(20).startDigits).toBe(12);
        expect(ufovExposure(20)).toBe(70);
    });
    test('spanScore', () => {
        expect(spanScore(0)).toBe(0);
        expect(spanScore(4)).toBe(80);
        expect(spanScore(9)).toBe(100);
    });
});
