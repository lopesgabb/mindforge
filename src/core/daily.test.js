import { describe, test, expect, vi } from 'vitest';

let today = '2026-12-17';
vi.mock('../data/storage.js', () => ({ getToday: () => today }));

const { getTodayExercises, isPuzzle } = await import('./daily.js');

describe('treino do dia', () => {
    test('cinco séries e, no fim, o enigma ou o problema do dia', () => {
        const kinds = new Set();
        for (let d = 1; d <= 31; d++) {
            today = `2026-12-${String(d).padStart(2, '0')}`;
            const list = getTodayExercises();
            expect(list.length).toBe(6);
            expect(list.slice(0, 5).some(isPuzzle)).toBe(false);
            const last = list[5];
            expect(isPuzzle(last)).toBe(true);
            expect(['daily-riddle', 'daily-problem']).toContain(last.id);
            kinds.add(last.id === 'daily-problem' ? `problema-${last.kind}` : 'enigma');
            if (last.id === 'daily-problem') {
                expect(['math-problems', 'logic-problems']).toContain(last.loadFrom);
                expect(last.category).toBe('problems');
            }
        }
        // ao longo de um mês aparecem os três: enigma, problema de matemática e de lógica
        expect(kinds).toEqual(new Set(['enigma', 'problema-math', 'problema-logic']));
    });

    test('a mesma data dá o mesmo item', () => {
        today = '2026-12-20';
        expect(getTodayExercises().map(e => e.id)).toEqual(getTodayExercises().map(e => e.id));
    });
});
