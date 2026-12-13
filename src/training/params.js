/**
 * Parâmetros finos por nível para os exercícios de limiar, em que a carga
 * é um número claro: N do N-Back, tamanho da sequência, dígitos, tempo de exposição.
 * Os outros exercícios usam a faixa de dificuldade (levelToDifficulty).
 */
import { levelProgress } from './load.js';

/** Dual N-Back: N de 1 a 5, mais rápido e mais longo conforme sobe. */
export function nbackParams(level) {
    const l = Math.max(1, Math.min(20, Math.round(level)));
    const n = l <= 3 ? 1 : l <= 7 ? 2 : l <= 11 ? 3 : l <= 15 ? 4 : 5;
    const p = levelProgress(l);
    return {
        startN: n,
        totalRounds: 20 + n * 2,
        interval: Math.round(3000 - p * 600) // 3,0 s → 2,4 s
    };
}

/** Sequência de Cores: tamanho inicial da sequência (2 a 8). */
export function sequenceStart(level) {
    return 2 + Math.floor((Math.max(1, Math.min(20, level)) - 1) / 3);
}

/** Memória Numérica: dígitos iniciais (3 a 12) e tempo de exibição. */
export function numberMemoryParams(level) {
    const l = Math.max(1, Math.min(20, level));
    return {
        startDigits: 3 + Math.floor((l - 1) / 2),
        showTime: Math.round(3000 - levelProgress(l) * 1200) // 3,0 s → 1,8 s
    };
}

/** UFOV: tempo inicial de exposição (260 ms → 70 ms). */
export function ufovExposure(level) {
    return Math.round(260 - levelProgress(level) * 190);
}

/**
 * Nota de um exercício de span (sequência, dígitos) relativa ao ponto de partida.
 * Errar logo de cara dá 0; passar 4 rodadas além do início dá 80; 5 ou mais dá 100.
 */
export function spanScore(roundsPassed) {
    return Math.max(0, Math.min(100, Math.round((roundsPassed / 5) * 100)));
}
