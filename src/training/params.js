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

const lerp = (a, b, l) => a + (b - a) * levelProgress(clampL(l));

/**
 * Stroop: menos itens congruentes com a carga; a partir da 12, quando a palavra
 * vem numa moldura, a regra se inverte (responda a palavra), o que treina troca de regra.
 */
export function stroopParams(level) {
    const l = clampL(level);
    return {
        time: 45,
        congruentRate: l <= 3 ? 0.3 : l <= 8 ? 0.15 : 0.08,
        switchRate: l < 12 ? 0 : Math.min(0.45, 0.2 + (l - 12) * 0.03),
        expected: Math.round(lerp(16, 28, l))
    };
}

/** Rastreamento: bolas, alvos, velocidade e tempo de rastreio. */
export function motParams(level) {
    const l = clampL(level);
    return {
        total: Math.round(lerp(7, 14, l)),
        targets: Math.min(5, 2 + Math.floor((l - 1) / 5)),
        speed: +lerp(1.2, 3, l).toFixed(2),
        trackTime: Math.round(lerp(5000, 10000, l) / 500) * 500,
        rounds: 6
    };
}

/** Tabela de Schulte: tamanho da grade e, a partir da 16, ordem decrescente. */
export function schulteParams(level) {
    const l = clampL(level);
    return { size: l <= 3 ? 3 : l <= 9 ? 4 : 5, descending: l >= 16, expectedMs: Math.round(lerp(1300, 900, l)) };
}

/** Padrão de Cores: grade, casas pintadas, cores e tempo para memorizar. */
export function colorPatternParams(level) {
    const l = clampL(level);
    return {
        size: l <= 5 ? 3 : l <= 12 ? 4 : 5,
        marked: Math.round(lerp(3, 10, l)),
        colors: Math.min(4, 2 + Math.floor((l - 1) / 7)),
        showMs: Math.round(lerp(4000, 2200, l)),
        rounds: 6
    };
}

/** Cálculo Rápido: faixa das contas (1 a 3) e meta de acertos líquidos em 60 s. */
export function speedMathParams(level) {
    const l = clampL(level);
    const tier = l <= 6 ? 1 : l <= 13 ? 2 : 3;
    const start = { 1: 1, 2: 7, 3: 14 }[tier];
    return { tier, time: 60, expected: { 1: 18, 2: 13, 3: 9 }[tier] + (l - start) };
}

/** Memória Melódica: notas disponíveis e tamanho inicial. */
export function melodyParams(level) {
    const l = clampL(level);
    return { notes: l <= 5 ? 4 : l <= 12 ? 6 : 8, start: l <= 8 ? 3 : l <= 15 ? 4 : 5 };
}

/** Ritmo: batidas, intervalos e tolerância do erro. */
export function rhythmParams(level) {
    const l = clampL(level);
    return { rounds: 8, baseLength: 3 + Math.floor((l - 1) / 5), maxGap: Math.round(lerp(650, 380, l)), tolerance: Math.round(lerp(220, 90, l)) };
}

/**
 * Reação e freio: até a carga 4 é reação simples. Depois entra o freio (Go/No-Go):
 * algumas figuras pedem para não tocar, ficam mais parecidas com o sinal de tocar
 * e a janela de resposta encurta.
 */
export function reactionParams(level) {
    const l = clampL(level);
    const nogo = l <= 4 ? null : l <= 10 ? ['square', 'outline'] : l <= 15 ? ['square', 'solid'] : ['circle', 'half'];
    return {
        trials: l <= 4 ? 8 : 20,
        nogo,
        nogoRate: l <= 4 ? 0 : Math.min(0.4, 0.25 + (l - 5) * 0.01),
        windowMs: Math.round(lerp(1100, 550, l)),
        fastMs: 260,
        slowMs: Math.round(lerp(650, 480, l))
    };
}

/** Rotação Mental: tamanho da peça, giro máximo e tempo de referência por resposta. */
export function rotationParams(level) {
    const l = clampL(level);
    return {
        cells: 5 + Math.floor((l - 1) / 7),
        maxAngle: Math.round(lerp(60, 180, l) / 15) * 15,
        rotateBoth: l >= 12,
        trials: 16,
        expectedMs: Math.round(lerp(3200, 1900, l))
    };
}

/** Conta e Letra (span complexo): tamanhos dos conjuntos e tempo para cada conta. */
export function opSpanParams(level) {
    const l = clampL(level);
    const sets = l <= 4 ? [2, 2, 3] : l <= 9 ? [3, 3, 4] : l <= 14 ? [3, 4, 5] : [4, 5, 6];
    return { sets, mathMs: Math.round(lerp(6000, 3500, l)), letterMs: 1000, hard: l >= 10 };
}
