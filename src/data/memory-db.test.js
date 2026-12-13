// Sem fake-indexeddb de propósito: simula um navegador que não deixa abrir o IndexedDB.
import { describe, test, expect } from 'vitest';

globalThis.indexedDB = undefined;
const Storage = await import('./storage.js');

describe('armazenamento só em memória', () => {
    test('cai para memória quando o IndexedDB não abre', async () => {
        await Storage.initStorage();
        expect(Storage.isMemoryOnly()).toBe(true);
    });

    test('guarda perfil, notas e carga durante a sessão', async () => {
        await Storage.createProfile('Ana');
        expect((await Storage.getProfile()).name).toBe('Ana');

        await Storage.addScore('stroop-test', { score: 90, difficulty: 1, level: 1, time: 30 });
        await Storage.addScore('stroop-test', { score: 70, difficulty: 1, level: 3, time: 28 });
        const all = await Storage.getAllScores();
        expect(all['stroop-test']).toHaveLength(2);

        const change = await Storage.recordLoadResult('stroop-test', 95);
        expect(change.after).toBeGreaterThan(change.before);
        expect(await Storage.getLoadLevel('stroop-test')).toBe(change.after);
    });

    test('apaga tudo e exporta vazio depois', async () => {
        await Storage.clearAll();
        const data = await Storage.exportData();
        expect(data.keyval).toEqual([]);
        expect(data.scores).toEqual([]);
        expect(data.daily).toEqual([]);
    });

    test('limita o histórico a 100 partidas por exercício', async () => {
        for (let i = 0; i < 105; i++) await Storage.addScore('reaction-time', { score: 50, difficulty: 1, time: 1 });
        expect(await Storage.getScores('reaction-time')).toHaveLength(100);
    });
});
