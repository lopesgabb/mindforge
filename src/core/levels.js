/**
 * Mentis: níveis e XP (a escada da academia)
 */

const LEVELS = [
    { level: 0, name: 'Ouvinte', minXP: 0, icon: '<i class="ph ph-plant"></i>' },
    { level: 1, name: 'Aprendiz', minXP: 100, icon: '<i class="ph ph-book-open"></i>' },
    { level: 2, name: 'Discípulo', minXP: 250, icon: '<i class="ph ph-magnifying-glass"></i>' },
    { level: 3, name: 'Estudioso', minXP: 500, icon: '<i class="ph ph-lightbulb"></i>' },
    { level: 4, name: 'Pensador', minXP: 800, icon: '<i class="ph ph-compass-tool"></i>' },
    { level: 5, name: 'Dialético', minXP: 1200, icon: '<i class="ph ph-strategy"></i>' },
    { level: 6, name: 'Retórico', minXP: 1800, icon: '<i class="ph ph-graduation-cap"></i>' },
    { level: 7, name: 'Filósofo', minXP: 2500, icon: '<i class="ph ph-sparkle"></i>' },
    { level: 8, name: 'Sábio', minXP: 3500, icon: '<i class="ph ph-dna"></i>' },
    { level: 9, name: 'Mestre', minXP: 5000, icon: '<i class="ph ph-brain"></i>' },
    { level: 10, name: 'Escolarca', minXP: 7500, icon: '<i class="ph ph-crown"></i>' }
];

export function getLevelForXP(xp) {
    let currentLevel = LEVELS[0];
    for (let i = LEVELS.length - 1; i >= 0; i--) {
        if (xp >= LEVELS[i].minXP) {
            currentLevel = LEVELS[i];
            break;
        }
    }
    return currentLevel;
}

export function getNextLevel(xp) {
    const current = getLevelForXP(xp);
    const nextIdx = current.level + 1;
    return nextIdx < LEVELS.length ? LEVELS[nextIdx] : null;
}

export function getProgress(xp) {
    const current = getLevelForXP(xp);
    const next = getNextLevel(xp);
    if (!next) return { percent: 100, currentXP: xp, neededXP: 0 };
    const range = next.minXP - current.minXP;
    const progress = xp - current.minXP;
    return {
        percent: Math.min(100, Math.round((progress / range) * 100)),
        currentXP: progress,
        neededXP: range
    };
}

/**
 * Calculate XP earned from an exercise result
 * @param {number} score - Score 0-100
 * @param {number} difficulty - 1, 2, or 3
 * @param {boolean} isDaily - If part of daily challenge
 * @returns {number} XP earned
 */
export function calculateXP(score, difficulty, isDaily) {
    const baseXP = Math.round(score * 0.3); // max 30 base XP
    const diffMultiplier = [1, 1.5, 2][difficulty - 1] || 1;
    const dailyBonus = isDaily ? 1.25 : 1;
    return Math.round(baseXP * diffMultiplier * dailyBonus);
}

export function getAllLevels() {
    return LEVELS;
}
