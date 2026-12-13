import 'fake-indexeddb/auto';
import { describe, it, expect, beforeAll } from 'vitest';
import { ASSESSMENT, startLevelFor } from './assessment.js';
import { CATALOG } from '../exercises/catalog.js';

const memoryStore = new Map();
globalThis.localStorage = {
    getItem: (k) => (memoryStore.has(k) ? memoryStore.get(k) : null),
    setItem: (k, v) => memoryStore.set(k, String(v)),
    removeItem: (k) => memoryStore.delete(k),
    key: (i) => [...memoryStore.keys()][i] ?? null,
    get length() { return memoryStore.size; }
};
const Storage = await import('../data/storage.js');

describe('prova de entrada', () => {
    beforeAll(async () => { await Storage.clearAll(); });

    it('cada passo aponta para um exercício e categorias que existem', () => {
        const ids = Object.values(CATALOG).flat().map(e => e.id);
        for (const step of ASSESSMENT) {
            expect(ids).toContain(step.exerciseId);
            for (const c of step.cats) expect(CATALOG[c]?.length).toBeGreaterThan(0);
            expect(step.level).toBeGreaterThanOrEqual(1);
            expect(step.level).toBeLessThanOrEqual(20);
        }
    });

    it('nota maior dá carga de partida maior, sempre entre 1 e 20', () => {
        let prev = 0;
        for (let s = 0; s <= 100; s += 5) {
            const l = startLevelFor(s);
            expect(l).toBeGreaterThanOrEqual(prev);
            expect(l).toBeGreaterThanOrEqual(1);
            expect(l).toBeLessThanOrEqual(20);
            prev = l;
        }
        expect(startLevelFor(10)).toBeLessThan(startLevelFor(95));
    });

    it('seedLoads não mexe em exercício que já tem histórico', async () => {
        await Storage.recordLoadResult('schulte-table', 95);
        const before = (await Storage.getLoads())['schulte-table'].level;
        await Storage.seedLoads(['schulte-table', 'stroop-test'], 6);
        const after = await Storage.getLoads();
        expect(after['schulte-table'].level).toBe(before);
        expect(after['stroop-test'].level).toBe(6);
    });
});

describe('treino do dia', () => {
    it('em algum dia do mês aparece um exercício de padrões', async () => {
        const Daily = await import('./daily.js');
        const patternIds = new Set(CATALOG.patterns.map(e => e.id));
        let seen = false;
        const { vi } = await import('vitest');
        for (let d = 1; d <= 28 && !seen; d++) {
            vi.useFakeTimers(); vi.setSystemTime(new Date(2027, 0, d, 12));
            seen = Daily.getTodayExercises().some(e => patternIds.has(e.id));
            vi.useRealTimers();
        }
        expect(seen).toBe(true);
    });
});
