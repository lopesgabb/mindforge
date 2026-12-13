import { describe, it, expect } from 'vitest';
import { getLevelForXP, getNextLevel, getProgress, calculateXP, getAllLevels } from './levels.js';

describe('getLevelForXP', () => {
    it('returns Ouvinte at 0 XP', () => {
        expect(getLevelForXP(0).level).toBe(0);
    });
    it('returns the exact level at each threshold boundary', () => {
        expect(getLevelForXP(100).level).toBe(1);
        expect(getLevelForXP(99).level).toBe(0);
        expect(getLevelForXP(7500).level).toBe(10);
    });
    it('caps at Escolarca above the max threshold', () => {
        expect(getLevelForXP(999999).level).toBe(10);
    });
});

describe('getNextLevel', () => {
    it('returns level 1 when at level 0', () => {
        expect(getNextLevel(0).level).toBe(1);
    });
    it('returns null at max level', () => {
        expect(getNextLevel(7500)).toBeNull();
    });
});

describe('getProgress', () => {
    it('returns 100% with neededXP 0 at max level', () => {
        expect(getProgress(7500)).toEqual({ percent: 100, currentXP: 7500, neededXP: 0 });
    });
    it('returns 50% halfway between thresholds', () => {
        // level 0 (0) -> level 1 (100): 50 XP is 50%
        expect(getProgress(50).percent).toBe(50);
    });
});

describe('calculateXP', () => {
    it('computes base XP: score 100, easy, free play = 30', () => {
        expect(calculateXP(100, 1, false)).toBe(30);
    });
    it('applies difficulty multiplier: score 100, hard = 60', () => {
        expect(calculateXP(100, 3, false)).toBe(60);
    });
    it('applies daily bonus: score 100, easy, daily = 38', () => {
        expect(calculateXP(100, 1, true)).toBe(38); // round(30 * 1.25)
    });
    it('returns 0 for score 0', () => {
        expect(calculateXP(0, 1, false)).toBe(0);
    });
    it('falls back to 1x multiplier for invalid difficulty', () => {
        expect(calculateXP(100, 99, false)).toBe(30);
    });
});

describe('getAllLevels', () => {
    it('has 11 levels with strictly increasing thresholds', () => {
        const levels = getAllLevels();
        expect(levels).toHaveLength(11);
        for (let i = 1; i < levels.length; i++) {
            expect(levels[i].minXP).toBeGreaterThan(levels[i - 1].minXP);
        }
    });
});
