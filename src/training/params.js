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

const clampL = (level) => Math.max(1, Math.min(20, Math.round(Number(level) || 1)));

/** Nível equivalente às três dificuldades fixas do "jogar sem mexer na carga". */
export function levelForDifficulty(difficulty) {
    return { 1: 3, 2: 10, 3: 17 }[difficulty] || 3;
}

/**
 * Cartas de Memória: pares (4 a 12), colunas, tempo de espiada e se as figuras
 * podem repetir a forma (mudando só o preenchimento), o que exige mais atenção.
 */
export function memoryCardsParams(level) {
    const l = clampL(level);
    const steps = [
        [2, 4, 4], [5, 5, 5], [8, 6, 4], [11, 8, 4], [14, 9, 6], [17, 10, 5], [20, 12, 6]
    ];
    const [, pairs, cols] = steps.find(([max]) => l <= max);
    return {
        pairs,
        cols,
        peekMs: Math.round(2500 - levelProgress(l) * 1900), // 2,5 s → 0,6 s
        similar: l >= 9
    };
}

/** Comparação Rápida: tamanho das sequências comparadas (3 a 9) e quanto o erro se esconde. */
export function quickMatchParams(level) {
    const l = clampL(level);
    return {
        length: 3 + Math.floor((l - 1) / 3),
        // nos níveis altos a diferença é uma troca de vizinhos, mais difícil de ver
        swapOnly: l >= 12,
        time: 45
    };
}

/** Encontre o Diferente: tamanho da grade (4 a 7) e quão parecido é o intruso. */
export function oddFinderParams(level) {
    const l = clampL(level);
    return {
        gridSize: 4 + Math.floor((l - 1) / 6),
        rounds: 8,
        // 0: forma diferente; 1: só o preenchimento; 2: só a rotação (letras espelhadas)
        subtlety: l <= 6 ? 0 : l <= 13 ? 1 : 2,
        expectedMs: Math.round(3500 - levelProgress(l) * 1200)
    };
}

/**
 * Campo Visual: par de figuras do centro (fica mais parecido), alvo na borda
 * a partir da carga 3, distratores a partir da 8 e cada vez mais densos.
 */
export function ufovParams(level) {
    const l = Math.max(1, Math.min(20, Math.round(Number(level) || 1)));
    const pairs = [['circle', 'square'], ['square', 'diamond'], ['circle', 'hexagon']];
    return {
        exposureMs: ufovExposure(l),
        rounds: 16,
        pair: pairs[l <= 6 ? 0 : l <= 13 ? 1 : 2],
        peripheral: l >= 3,
        distractorRate: l < 8 ? 0 : Math.min(1, 0.35 + (l - 8) * 0.06)
    };
}
