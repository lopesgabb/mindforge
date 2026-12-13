import 'fake-indexeddb/auto';
import { describe, test, expect, beforeEach, vi, afterEach } from 'vitest';

const memoryStore = new Map();
globalThis.localStorage = {
    getItem: (k) => (memoryStore.has(k) ? memoryStore.get(k) : null),
    setItem: (k, v) => memoryStore.set(k, String(v)),
    removeItem: (k) => memoryStore.delete(k),
    key: (i) => [...memoryStore.keys()][i] ?? null,
    get length() { return memoryStore.size; }
};

const Storage = await import('./storage.js');

beforeEach(async () => {
    await Storage.clearAll();
});

afterEach(() => {
    vi.useRealTimers();
});

describe('datas no fuso local', () => {
    test('getDateString usa o dia do aparelho, não UTC', () => {
        // 22h de 12/12 num fuso qualquer: o dia local continua 12
        const d = new Date(2026, 11, 12, 22, 30);
        expect(Storage.getDateString(d)).toBe('2026-12-12');
    });

    test('getDateString preenche mês e dia com zero', () => {
        expect(Storage.getDateString(new Date(2026, 0, 5, 9))).toBe('2026-01-05');
    });
});

describe('sequência (streak)', () => {
    test('conta dias seguidos e guarda o recorde', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 10, 23, 0));
        expect((await Storage.updateStreak()).current).toBe(1);
        vi.setSystemTime(new Date(2026, 11, 11, 23, 30));
        expect((await Storage.updateStreak()).current).toBe(2);
        vi.setSystemTime(new Date(2026, 11, 11, 23, 59));
        expect((await Storage.updateStreak()).current).toBe(2);
        vi.setSystemTime(new Date(2026, 11, 13, 8, 0));
        const s = await Storage.updateStreak();
        expect(s.current).toBe(1);
        expect(s.best).toBe(2);
    });

    test('data "do futuro" gravada no tempo do UTC não zera a sequência', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 12, 22, 0));
        await Storage.importData({ keyval: [{ key: 'streak', value: { current: 5, best: 9, lastPlayedDate: '2026-12-13' } }] });
        const s = await Storage.updateStreak();
        expect(s.current).toBe(5);
    });
});

describe('histórico de pontuações', () => {
    test('passa de 100 partidas sem erro e guarda só as 100 mais recentes', async () => {
        for (let i = 0; i < 103; i++) {
            await Storage.addScore('memory-cards', { score: i % 101, difficulty: 1, time: 10 });
        }
        const scores = await Storage.getScores('memory-cards');
        expect(scores).toHaveLength(100);
    });
});

describe('importar backup', () => {
    test('corrige tipos errados em vez de quebrar as telas', async () => {
        await Storage.importData({
            keyval: [
                { key: 'profile', value: { name: '<b>Ana</b>', xp: '900' } },
                { key: 'sleepLog', value: { '2026-12-01': { hours: 'oito', quality: 99, bedtime: '<x>' }, 'lixo': {} } },
                { key: 'desconhecida', value: { a: 1 } }
            ],
            scores: [{ exerciseId: 'speed-math', score: 250, difficulty: 7 }]
        });
        const profile = await Storage.getProfile();
        expect(profile.xp).toBe(900);
        expect(profile.level).toBeGreaterThan(0);
        const sleep = await Storage.getSleepLog();
        expect(Object.keys(sleep)).toEqual(['2026-12-01']);
        expect(sleep['2026-12-01'].hours).toBe(0);
        expect(sleep['2026-12-01'].quality).toBe(5);
        expect(sleep['2026-12-01'].bedtime).toBe('23:00');
        const [score] = await Storage.getScores('speed-math');
        expect(score.score).toBe(100);
        expect(score.difficulty).toBe(1);
    });

    test('backup malicioso não leva HTML nem campos estranhos para as telas', async () => {
        await Storage.importData({
            keyval: [{ key: 'settings', value: { sound: false, theme: '<img src=x onerror=alert(1)>', assessedAt: '<b>' } }],
            scores: [{ exerciseId: '<script>', score: 50 }, { exerciseId: 'stroop-test', score: 70, date: '<i>' }],
            daily: [{ dateStr: '2026-12-10', completed: true, results: [{ exerciseId: 'stroop-test', score: '<img src=x>' }, { exerciseId: '"><x', score: 10 }], extra: '<x>' }]
        });
        const settings = await Storage.getSettings();
        expect(settings.theme).toBeUndefined();
        expect(settings.assessedAt).toBeUndefined();
        expect(settings.sound).toBe(false);
        expect(await Storage.getScores('<script>')).toHaveLength(0);
        const [s] = await Storage.getScores('stroop-test');
        expect(Number.isNaN(Date.parse(s.date))).toBe(false);
        const day = await Storage.getDailyData('2026-12-10');
        expect(day.extra).toBeUndefined();
        expect(day.results).toEqual([{ exerciseId: 'stroop-test', score: 0, time: 0 }]);
    });

    test('recusa backup que não é objeto', async () => {
        await expect(Storage.importData([])).rejects.toThrow();
    });
});
