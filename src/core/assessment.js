/**
 * Prova de entrada: três exercícios curtos, um por área do busto, que decidem a
 * carga de partida de todos os exercícios daquela área. Sem ela, todo mundo começa
 * na carga I e quem já tem prática perde as primeiras sessões em exercícios fáceis.
 * Módulo puro, para testar.
 */
export const ASSESSMENT = [
    { area: 'memory', label: 'Memória', exerciseId: 'number-memory', level: 5, cats: ['memory', 'advanced'],
      why: 'Quantos algarismos você guarda de uma vez.' },
    { area: 'attention', label: 'Atenção', exerciseId: 'stroop-test', level: 5, cats: ['attention', 'speed'],
      why: 'Quão rápido você responde ignorando o que distrai.' },
    { area: 'reasoning', label: 'Raciocínio', exerciseId: 'pattern-matrix', level: 8, cats: ['logic', 'patterns', 'problems'],
      why: 'Como você acha regras em figuras que nunca viu.' }
];

/** Carga de partida a partir da nota da prova (0 a 100). */
export function startLevelFor(score) {
    const s = Number(score) || 0;
    if (s >= 90) return 11;
    if (s >= 75) return 8;
    if (s >= 60) return 6;
    if (s >= 40) return 4;
    return 2;
}
