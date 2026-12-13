/**
 * Carga adaptativa: a "carga" de cada exercício, como o peso na academia.
 *
 * Cada exercício tem um nível de 1 a 20, guardado entre sessões. Depois de cada partida
 * no modo adaptativo, o nível sobe quando foi fácil, fica quando foi na medida e desce
 * quando foi pesado demais. A meta é manter a pessoa na zona de esforço (nota 60 a 84),
 * onde o cérebro é exigido sem desistir.
 *
 * Módulo puro (sem banco nem DOM) para poder ser testado.
 */

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 20;
export const DEFAULT_LEVEL = 1;
export const EFFORT_ZONE = { min: 60, max: 84 };
const HISTORY_SIZE = 10;

function clampLevel(level) {
    const n = Math.round(Number(level));
    if (!Number.isFinite(n)) return DEFAULT_LEVEL;
    return Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, n));
}

/**
 * Próximo nível a partir da nota (0 a 100) da última partida.
 * - 90 ou mais: sobe 2 enquanto ainda está calibrando (nível até 5), senão sobe 1
 * - 85 a 89: sobe 1
 * - 60 a 84: fica (zona de esforço)
 * - abaixo de 60: desce 1
 */
export function nextLevel(level, score) {
    const current = clampLevel(level);
    const s = Number(score);
    if (!Number.isFinite(s)) return current;
    let delta = 0;
    if (s >= 90) delta = current <= 5 ? 2 : 1;
    else if (s > EFFORT_ZONE.max) delta = 1;
    else if (s < EFFORT_ZONE.min) delta = -1;
    return clampLevel(current + delta);
}

/** Faixa de dificuldade antiga (1, 2 ou 3) para exercícios que ainda não usam o nível fino. */
export function levelToDifficulty(level) {
    const l = clampLevel(level);
    if (l <= 7) return 1;
    if (l <= 14) return 2;
    return 3;
}

/** Quanto do caminho até o nível máximo já foi feito, de 0 a 1. */
export function levelProgress(level) {
    return (clampLevel(level) - MIN_LEVEL) / (MAX_LEVEL - MIN_LEVEL);
}

/** Estado novo de carga de um exercício depois de uma partida. */
export function applyResult(state, score, now = new Date()) {
    const before = clampLevel(state?.level ?? DEFAULT_LEVEL);
    const after = nextLevel(before, score);
    const history = Array.isArray(state?.history) ? state.history.slice(-(HISTORY_SIZE - 1)) : [];
    history.push({ score: Math.max(0, Math.min(100, Math.round(Number(score) || 0))), level: before });
    return {
        level: after,
        best: Math.max(clampLevel(state?.best ?? before), after),
        sessions: (Number(state?.sessions) || 0) + 1,
        history,
        updatedAt: now.toISOString()
    };
}

/** Texto curto sobre a mudança de nível, para a tela de resultado. */
export function describeChange(before, after) {
    if (after > before) return `Carga subiu: nível ${before} → ${after}`;
    if (after < before) return `Carga ajustada: nível ${before} → ${after}`;
    return `Na zona de esforço: nível ${after}`;
}

/** Limpa um registro de cargas vindo de backup. */
export function sanitizeLoads(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const clean = {};
    for (const [id, state] of Object.entries(value)) {
        if (typeof id !== 'string' || id.length > 64 || !state || typeof state !== 'object') continue;
        clean[id] = {
            level: clampLevel(state.level),
            best: clampLevel(state.best ?? state.level),
            sessions: Math.max(0, Math.round(Number(state.sessions) || 0)),
            history: (Array.isArray(state.history) ? state.history : [])
                .slice(-HISTORY_SIZE)
                .map(h => ({
                    score: Math.max(0, Math.min(100, Math.round(Number(h?.score) || 0))),
                    level: clampLevel(h?.level)
                })),
            updatedAt: typeof state.updatedAt === 'string' ? state.updatedAt : null
        };
    }
    return clean;
}
