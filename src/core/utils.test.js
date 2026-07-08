import { describe, it, expect } from 'vitest';
import { shuffleArray, formatTime, registerTimer, clearTimers, getActiveTimers } from './utils.js';

describe('shuffleArray', () => {
    it('returns a new array with the same elements', () => {
        const input = [1, 2, 3, 4, 5];
        const out = shuffleArray(input);
        expect(out).not.toBe(input);
        expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
        expect(input).toEqual([1, 2, 3, 4, 5]); // input not mutated
    });
    it('handles empty and single-element arrays', () => {
        expect(shuffleArray([])).toEqual([]);
        expect(shuffleArray([7])).toEqual([7]);
    });
});

describe('formatTime', () => {
    it('formats ms as M:SS', () => {
        expect(formatTime(0)).toBe('0:00');
        expect(formatTime(65000)).toBe('1:05');
        expect(formatTime(599000)).toBe('9:59');
    });
});

describe('timer registry', () => {
    it('registers and clears timers', () => {
        clearTimers();
        registerTimer(setTimeout(() => {}, 10000));
        expect(getActiveTimers()).toHaveLength(1);
        clearTimers();
        expect(getActiveTimers()).toHaveLength(0);
    });
});
