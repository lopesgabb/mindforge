import Dexie from 'dexie';
import * as Levels from '../core/levels.js';

export const db = new Dexie('MindForgeDB');

db.version(1).stores({
    keyval: 'key', // 'profile', 'streak', 'categoryStats', 'generalStats', 'settings', 'sleepLog'
    scores: '++id, exerciseId, date',
    daily: 'dateStr'
});

const PREFIX = 'mindforge_';
const KEYVAL_KEYS = new Set(['profile', 'streak', 'categoryStats', 'generalStats', 'settings', 'sleepLog']);

function normalizeName(name) {
    const value = String(name || 'Jogador')
        .replace(/[\u0000-\u001f\u007f]/g, '')
        .trim()
        .slice(0, 40);
    return value || 'Jogador';
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export async function initStorage() {
    const migrated = localStorage.getItem('mindforge_migrated');
    if (!migrated) {
        await migrateFromLocalStorage();
        localStorage.setItem('mindforge_migrated', 'true');
    }
}

async function migrateFromLocalStorage() {
    const data = {};
    Object.keys(localStorage)
        .filter(k => k.startsWith(PREFIX) && k !== 'mindforge_migrated')
        .forEach(k => {
            try {
                data[k.replace(PREFIX, '')] = JSON.parse(localStorage.getItem(k));
            } catch (e) {
                console.error('Migration parse error', e);
            }
        });

    const keyVals = ['profile', 'streak', 'categoryStats', 'generalStats', 'settings', 'sleepLog'];
    for (const key of keyVals) {
        if (data[key]) {
            await db.keyval.put({ key, value: data[key] });
        }
    }

    if (data['scores']) {
        const scoreEntries = [];
        for (const [exerciseId, scoresList] of Object.entries(data['scores'])) {
            for (const score of scoresList) {
                scoreEntries.push({ ...score, exerciseId });
            }
        }
        if (scoreEntries.length > 0) {
            await db.scores.bulkAdd(scoreEntries);
        }
    }

    if (data['daily']) {
        const dailyEntries = [];
        for (const [dateStr, dailyData] of Object.entries(data['daily'])) {
            dailyEntries.push({ dateStr, ...dailyData });
        }
        if (dailyEntries.length > 0) {
            await db.daily.bulkAdd(dailyEntries);
        }
    }
}

async function getKV(key, defaultValue = null) {
    const record = await db.keyval.get(key);
    return record ? record.value : defaultValue;
}

async function setKV(key, value) {
    await db.keyval.put({ key, value });
    return value;
}

export async function getProfile() {
    return await getKV('profile');
}

export async function createProfile(name) {
    const profile = {
        name: normalizeName(name),
        created: new Date().toISOString(),
        xp: 0,
        level: 0
    };
    return await setKV('profile', profile);
}

export async function updateProfile(updates) {
    const profile = await getProfile();
    if (profile) {
        if (Object.prototype.hasOwnProperty.call(updates, 'name')) {
            updates.name = normalizeName(updates.name);
        }
        Object.assign(profile, updates);
        await setKV('profile', profile);
    }
    return profile;
}

export async function addXP(amount) {
    const profile = await getProfile();
    if (profile) {
        profile.xp = (profile.xp || 0) + amount;
        profile.level = Levels.getLevelForXP(profile.xp).level;
        await setKV('profile', profile);
    }
    return profile;
}

export async function getStreak() {
    return await getKV('streak', { current: 0, best: 0, lastPlayedDate: null });
}

export async function updateStreak() {
    const streak = await getStreak();
    const today = getToday();
    const yesterday = getDateString(new Date(Date.now() - 86400000));

    if (streak.lastPlayedDate === today) {
        return streak;
    }

    if (streak.lastPlayedDate === yesterday) {
        streak.current += 1;
    } else {
        streak.current = 1;
    }

    if (streak.current > streak.best) {
        streak.best = streak.current;
    }

    streak.lastPlayedDate = today;
    await setKV('streak', streak);
    return streak;
}

export async function getScores(exerciseId) {
    return await db.scores.where('exerciseId').equals(exerciseId).toArray();
}

export async function addScore(exerciseId, scoreData) {
    await db.scores.add({
        ...scoreData,
        exerciseId,
        date: new Date().toISOString()
    });
    
    const count = await db.scores.where('exerciseId').equals(exerciseId).count();
    if (count > 100) {
        const oldest = await db.scores.where('exerciseId').equals(exerciseId).orderBy('date').first();
        if (oldest && oldest.id) {
            await db.scores.delete(oldest.id);
        }
    }
}

export async function getAllScores() {
    const allScoresArray = await db.scores.toArray();
    const res = {};
    for (const score of allScoresArray) {
        if (!res[score.exerciseId]) res[score.exerciseId] = [];
        res[score.exerciseId].push(score);
    }
    return res;
}

export async function getCategoryStats() {
    return await getKV('categoryStats', {
        memory: { totalScore: 0, count: 0, bestScore: 0 },
        logic: { totalScore: 0, count: 0, bestScore: 0 },
        speed: { totalScore: 0, count: 0, bestScore: 0 },
        attention: { totalScore: 0, count: 0, bestScore: 0 },
        patterns: { totalScore: 0, count: 0, bestScore: 0 },
        advanced: { totalScore: 0, count: 0, bestScore: 0 },
        musical: { totalScore: 0, count: 0, bestScore: 0 },
        physical: { totalScore: 0, count: 0, bestScore: 0 },
        mindfulness: { totalScore: 0, count: 0, bestScore: 0 }
    });
}

export async function updateCategoryStats(category, score) {
    const stats = await getCategoryStats();
    if (!stats[category]) {
        stats[category] = { totalScore: 0, count: 0, bestScore: 0 };
    }
    stats[category].totalScore += score;
    stats[category].count += 1;
    if (score > stats[category].bestScore) {
        stats[category].bestScore = score;
    }
    await setKV('categoryStats', stats);
    return stats;
}

export async function getDailyData(dateStr) {
    const dateQuery = dateStr || getToday();
    const data = await db.daily.get(dateQuery);
    return data || null;
}

export async function saveDailyData(data) {
    const dateStr = getToday();
    await db.daily.put({ dateStr, ...data });
}

export async function getAllDailyData() {
    const all = await db.daily.toArray();
    const res = {};
    all.forEach(d => {
        const { dateStr, ...rest } = d;
        res[dateStr] = rest;
    });
    return res;
}

export async function getGeneralStats() {
    return await getKV('generalStats', {
        totalExercises: 0,
        totalTime: 0,
        totalCorrect: 0,
        totalQuestions: 0
    });
}

export async function updateGeneralStats(exerciseTime, correct, total) {
    const stats = await getGeneralStats();
    stats.totalExercises += 1;
    stats.totalTime += exerciseTime || 0;
    stats.totalCorrect += correct || 0;
    stats.totalQuestions += total || 0;
    await setKV('generalStats', stats);
    return stats;
}

export async function getSettings() {
    return await getKV('settings', { difficulty: 1 });
}

export async function updateSettings(updates) {
    const settings = await getSettings();
    Object.assign(settings, updates);
    await setKV('settings', settings);
    return settings;
}

export async function getSleepLog() {
    return await getKV('sleepLog', {});
}

export async function saveSleepLog(sleepLog) {
    return await setKV('sleepLog', sleepLog || {});
}

export function getToday() {
    return getDateString(new Date());
}

export function getDateString(date) {
    return date.toISOString().split('T')[0];
}

export async function clearAll() {
    await db.delete();
    await db.open();
}

export async function exportData() {
    const data = {};
    data.keyval = await db.keyval.toArray();
    data.scores = await db.scores.toArray();
    data.daily = await db.daily.toArray();
    return data;
}

export async function importData(data) {
    if (!isPlainObject(data)) {
        throw new Error('Backup inválido.');
    }

    if (Array.isArray(data.keyval)) {
        const keyval = data.keyval
            .filter(item => isPlainObject(item) && KEYVAL_KEYS.has(item.key))
            .map(item => {
                if (item.key === 'profile' && isPlainObject(item.value)) {
                    return { ...item, value: { ...item.value, name: normalizeName(item.value.name) } };
                }
                return item;
            });
        if (keyval.length > 0) await db.keyval.bulkPut(keyval);
    }

    if (Array.isArray(data.scores)) {
        const scores = data.scores.filter(item =>
            isPlainObject(item) &&
            typeof item.exerciseId === 'string' &&
            Number.isFinite(Number(item.score))
        );
        if (scores.length > 0) await db.scores.bulkPut(scores);
    }

    if (Array.isArray(data.daily)) {
        const daily = data.daily.filter(item =>
            isPlainObject(item) &&
            typeof item.dateStr === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(item.dateStr)
        );
        if (daily.length > 0) await db.daily.bulkPut(daily);
    }
}

