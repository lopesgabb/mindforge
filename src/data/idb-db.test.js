import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import Dexie from 'dexie';
import { createIdbDb } from './idb-db.js';

describe('banco IndexedDB próprio', () => {
    it('lê o progresso que o Dexie gravou (quem já usava o app não perde nada)', async () => {
        const old = new Dexie('MindForgeDB');
        old.version(1).stores({ keyval: 'key', scores: '++id, exerciseId, date', daily: 'dateStr' });
        await old.keyval.put({ key: 'profile', value: { name: 'Ana', xp: 120 } });
        await old.scores.bulkAdd([
            { exerciseId: 'stroop-test', date: '2026-12-01', score: 70 },
            { exerciseId: 'stroop-test', date: '2026-11-30', score: 60 },
            { exerciseId: 'dual-nback', date: '2026-12-01', score: 50 }
        ]);
        await old.daily.put({ dateStr: '2026-12-01', completed: true });
        old.close();

        const db = createIdbDb();
        await db.open();
        expect((await db.keyval.get('profile')).value.name).toBe('Ana');
        expect(await db.scores.where('exerciseId').equals('stroop-test').count()).toBe(2);
        const sorted = await db.scores.where('exerciseId').equals('stroop-test').sortBy('date');
        expect(sorted.map(s => s.date)).toEqual(['2026-11-30', '2026-12-01']);
        const id = await db.scores.add({ exerciseId: 'ufov-training', date: '2026-12-02', score: 90 });
        expect(id).toBe(4);
        await db.scores.bulkDelete([1]);
        expect((await db.scores.toArray()).length).toBe(3);
        expect((await db.daily.toArray())[0].completed).toBe(true);
        await db.delete();
        await db.open();
        expect(await db.keyval.toArray()).toEqual([]);
    });
});
