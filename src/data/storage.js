import * as Levels from '../core/levels.js';
import * as Load from '../training/load.js';
import { createMemoryDb } from './memory-db.js';
import { createIdbDb } from './idb-db.js';

// O nome antigo do banco (MindForgeDB) fica, para o progresso de quem já usa o app não se perder.
export let db = createIdbDb();

/** true quando o navegador não deixou salvar e o app está guardando tudo só em memória. */
export function isMemoryOnly() {
    return db.memoryOnly === true;
}

function safeLocalStorage() {
    try { return window.localStorage; } catch { return null; }
}

const PREFIX = 'mindforge_';
const MAX_SCORES_PER_EXERCISE = 100;
const KEYVAL_KEYS = new Set(['profile', 'streak', 'categoryStats', 'generalStats', 'settings', 'sleepLog', 'loads']);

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

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

function toNumber(value, min, max, fallback = min) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
}

/**
 * Limpa um valor de backup importado para o formato que as telas esperam.
 * Retorna null quando o valor não serve.
 */
function sanitizeKeyval(key, value) {
    if (!isPlainObject(value)) return null;
    switch (key) {
        case 'profile': {
            const xp = Math.round(toNumber(value.xp, 0, 10_000_000, 0));
            return {
                name: normalizeName(value.name),
                created: typeof value.created === 'string' ? value.created : new Date().toISOString(),
                xp,
                level: Levels.getLevelForXP(xp).level
            };
        }
        case 'streak':
            return {
                current: Math.round(toNumber(value.current, 0, 100_000, 0)),
                best: Math.round(toNumber(value.best, 0, 100_000, 0)),
                lastPlayedDate: typeof value.lastPlayedDate === 'string' && DATE_RE.test(value.lastPlayedDate)
                    ? value.lastPlayedDate : null
            };
        case 'settings':
            // Só campos conhecidos: um backup não pode plantar chaves que alguma tela venha a exibir.
            return {
                difficulty: [1, 2, 3].includes(Number(value.difficulty)) ? Number(value.difficulty) : 1,
                sound: value.sound !== false,
                ...(typeof value.assessedAt === 'string' && DATE_RE.test(value.assessedAt) ? { assessedAt: value.assessedAt } : {})
            };
        case 'sleepLog': {
            const clean = {};
            for (const [date, entry] of Object.entries(value)) {
                if (!DATE_RE.test(date) || !isPlainObject(entry)) continue;
                clean[date] = {
                    bedtime: TIME_RE.test(entry.bedtime) ? entry.bedtime : '23:00',
                    waketime: TIME_RE.test(entry.waketime) ? entry.waketime : '07:00',
                    hours: toNumber(entry.hours, 0, 24, 0),
                    cycles: Math.round(toNumber(entry.cycles, 0, 16, 0)),
                    quality: Math.round(toNumber(entry.quality, 1, 5, 3)),
                    date
                };
            }
            return clean;
        }
        case 'categoryStats':
        case 'generalStats': {
            const clean = {};
            for (const [k, v] of Object.entries(value)) {
                if (isPlainObject(v)) {
                    clean[k] = Object.fromEntries(
                        Object.entries(v).map(([field, n]) => [field, toNumber(n, 0, Number.MAX_SAFE_INTEGER, 0)])
                    );
                } else {
                    clean[k] = toNumber(v, 0, Number.MAX_SAFE_INTEGER, 0);
                }
            }
            return clean;
        }
        case 'loads':
            return Load.sanitizeLoads(value);
        default:
            return null;
    }
}

const ID_RE = /^[a-z0-9-]{1,64}$/;
const isoOrNull = (v) => (typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v)) ? v : null);

/** Limpa um dia do treino diário vindo de backup. */
function sanitizeDaily(item) {
    if (!isPlainObject(item) || typeof item.dateStr !== 'string' || !DATE_RE.test(item.dateStr)) return null;
    const results = (Array.isArray(item.results) ? item.results : [])
        .filter(r => isPlainObject(r) && typeof r.exerciseId === 'string' && ID_RE.test(r.exerciseId))
        .slice(0, 12)
        .map(r => ({
            exerciseId: r.exerciseId,
            score: Math.round(toNumber(r.score, 0, 100, 0)),
            time: toNumber(r.time, 0, 86_400, 0)
        }));
    const completedAt = isoOrNull(item.completedAt);
    return {
        dateStr: item.dateStr,
        started: item.started === true || results.length > 0,
        completed: item.completed === true,
        currentIndex: Math.round(toNumber(item.currentIndex, 0, 12, results.length)),
        results,
        totalScore: results.reduce((s, r) => s + r.score, 0),
        ...(completedAt ? { completedAt } : {})
    };
}

export async function initStorage() {
    // Pede ao navegador para não apagar os dados quando faltar espaço (sem efeito se ele recusar).
    try {
        if (navigator.storage && navigator.storage.persist) {
            navigator.storage.persisted()
                .then(persisted => persisted || navigator.storage.persist())
                .catch(() => {});
        }
    } catch { /* sem pedido de armazenamento persistente */ }
    try {
        await db.open();
        await db.keyval.get('settings');
    } catch (error) {
        console.warn('IndexedDB indisponível; o progresso fica só em memória nesta aba.', error);
        db = createMemoryDb();
        return;
    }
    const local = safeLocalStorage();
    if (local && !local.getItem('mindforge_migrated')) {
        await migrateFromLocalStorage(local);
        local.setItem('mindforge_migrated', 'true');
    }
}

async function migrateFromLocalStorage(localStorage) {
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
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getDateString(yesterdayDate);

    // Datas antigas eram gravadas em UTC: depois das 21h no Brasil já caíam no "dia seguinte".
    // Uma data futura vinda dessa época conta como hoje, para não zerar a sequência.
    if (streak.lastPlayedDate && streak.lastPlayedDate >= today) {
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
    if (count > MAX_SCORES_PER_EXERCISE) {
        const sorted = await db.scores.where('exerciseId').equals(exerciseId).sortBy('date');
        const excess = sorted.slice(0, count - MAX_SCORES_PER_EXERCISE).map(s => s.id).filter(Boolean);
        if (excess.length > 0) await db.scores.bulkDelete(excess);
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
        problems: { totalScore: 0, count: 0, bestScore: 0 },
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

// --- Carga adaptativa por exercício ---

export async function getLoads() {
    return await getKV('loads', {});
}

export async function getLoadLevel(exerciseId) {
    const loads = await getLoads();
    return loads[exerciseId]?.level ?? Load.DEFAULT_LEVEL;
}

/** Registra a nota de uma partida adaptativa e devolve { before, after }. */
export async function recordLoadResult(exerciseId, score) {
    const loads = await getLoads();
    const before = loads[exerciseId]?.level ?? Load.DEFAULT_LEVEL;
    loads[exerciseId] = Load.applyResult(loads[exerciseId], score);
    await setKV('loads', loads);
    return { before, after: loads[exerciseId].level };
}

/**
 * Define a carga de partida dos exercícios indicados, sem mexer nos que a pessoa
 * já jogou no modo adaptativo (esses já têm carga medida de verdade).
 */
export async function seedLoads(exerciseIds, level) {
    const loads = await getLoads();
    const lvl = Math.max(Load.MIN_LEVEL, Math.min(Load.MAX_LEVEL, Math.round(Number(level)) || Load.DEFAULT_LEVEL));
    const now = new Date().toISOString();
    for (const id of exerciseIds) {
        if (loads[id]?.history?.length) continue;
        loads[id] = { level: lvl, best: lvl, sessions: 0, history: [], updatedAt: now };
    }
    await setKV('loads', loads);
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

/**
 * Data no fuso do aparelho (AAAA-MM-DD). Antes usava toISOString(), que é UTC,
 * e o dia virava às 21h no horário de Brasília.
 */
export function getDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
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
            .map(item => ({ key: item.key, value: sanitizeKeyval(item.key, item.value) }))
            .filter(item => item.value !== null);
        if (keyval.length > 0) await db.keyval.bulkPut(keyval);
    }

    if (Array.isArray(data.scores)) {
        const scores = data.scores
            .filter(item =>
                isPlainObject(item) &&
                typeof item.exerciseId === 'string' &&
                ID_RE.test(item.exerciseId) &&
                Number.isFinite(Number(item.score))
            )
            .map(item => ({
                ...(Number.isInteger(item.id) ? { id: item.id } : {}),
                exerciseId: item.exerciseId.slice(0, 64),
                score: toNumber(item.score, 0, 100, 0),
                difficulty: [1, 2, 3].includes(Number(item.difficulty)) ? Number(item.difficulty) : 1,
                ...(Number.isInteger(item.level) && item.level >= Load.MIN_LEVEL && item.level <= Load.MAX_LEVEL ? { level: item.level } : {}),
                time: toNumber(item.time, 0, 86_400, 0),
                date: isoOrNull(item.date) || new Date().toISOString()
            }));
        if (scores.length > 0) await db.scores.bulkPut(scores);
    }

    if (Array.isArray(data.daily)) {
        const daily = data.daily.map(sanitizeDaily).filter(Boolean);
        if (daily.length > 0) await db.daily.bulkPut(daily);
    }
}

