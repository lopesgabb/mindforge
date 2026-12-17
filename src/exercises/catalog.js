/**
 * Catálogo dos exercícios: só nome, descrição e área. O código de cada exercício
 * fica em arquivos separados e só é baixado quando a pessoa vai jogar
 * (loadExercise). Um teste confere que este catálogo bate com os exercícios.
 */
export const CATALOG = {
    memory: [
        { id: "memory-cards", name: "Cartas de Memória", category: "memory", description: "Vire duas cartas por vez e encontre todos os pares. Lembre onde cada figura apareceu." },
        { id: "sequence-recall", name: "Sequência de Cores", category: "memory", description: "Repita a sequência que acende. Ela ganha um passo a cada rodada." },
        { id: "number-memory", name: "Memória Numérica", category: "memory", description: "Guarde o número que aparece e digite-o de volta. Cada acerto traz um dígito a mais." },
        { id: "operation-span", name: "Conta e Letra", category: "memory", description: "Confira contas enquanto guarda letras na ordem. Treina a memória de trabalho sob distração." }
    ],
    logic: [
        { id: "number-sequence", name: "Sequência Numérica", category: "logic", description: "Descubra a regra por trás dos números e complete a lacuna." },
        { id: "pattern-matrix", name: "Matriz de Padrões", category: "logic", description: "Ache as regras que ligam linhas e colunas e escolha a peça que falta." },
        { id: "word-analogy", name: "Analogias", category: "logic", description: "A está para B assim como C está para quê? Ache a relação e complete." }
    ],
    problems: [
        { id: "math-problems", name: "Problemas de Matemática", category: "problems", description: "Problemas com história para montar a conta: idades, geometria, contagem, velocidades. Cada um vem com a solução passo a passo." },
        { id: "logic-problems", name: "Problemas de Lógica", category: "problems", description: "Dedução, quebra-cabeças clássicos e pegadinhas de raciocínio, com a solução explicada passo a passo." }
    ],
    speed: [
        { id: "speed-math", name: "Cálculo Rápido", category: "speed", description: "Resolva o máximo de contas de cabeça em 60 segundos." },
        { id: "quick-match", name: "Comparação Rápida", category: "speed", description: "Duas sequências aparecem. Decida, rápido e sem errar, se são idênticas." },
        { id: "reaction-time", name: "Reação e Freio", category: "speed", description: "Toque assim que o círculo aparecer. Nas cargas mais altas, segure o dedo quando vier outra figura." }
    ],
    attention: [
        { id: "stroop-test", name: "Teste Stroop", category: "attention", description: "A palavra diz uma cor e a tinta mostra outra. Responda a cor da tinta e ignore a palavra." },
        { id: "focus-finder", name: "Encontre o Diferente", category: "attention", description: "Ache a única figura diferente no meio das iguais. Quanto mais carga, mais sutil a diferença." },
        { id: "schulte-table", name: "Tabela de Schulte", category: "attention", description: "Toque os números em ordem o mais rápido que puder, varrendo a grade com o olhar." }
    ],
    patterns: [
        { id: "odd-one-out", name: "Intruso", category: "patterns", description: "Um item não pertence ao grupo. Descubra qual e por quê." },
        { id: "visual-sequence", name: "Sequência Visual", category: "patterns", description: "Descubra a regra que muda as figuras e escolha a próxima." },
        { id: "color-pattern", name: "Padrão de Cores", category: "patterns", description: "Guarde quais casas foram pintadas e de que cor, e refaça o desenho de memória." },
        { id: "mental-rotation", name: "Rotação Mental", category: "patterns", description: "Gire a peça de cabeça e diga se é a mesma ou o seu reflexo no espelho." }
    ],
    advanced: [
        { id: "dual-nback", name: "Dual N-Back", category: "advanced", description: "Acompanhe posição e letra ao mesmo tempo e avise quando uma delas repete a de N rodadas atrás. Um dos treinos mais estudados em pesquisas sobre memória de trabalho." },
        { id: "mot-tracking", name: "Rastreamento Visual (MOT)", category: "advanced", description: "Marque as bolas destacadas e siga-as com o olhar enquanto todas se misturam." },
        { id: "ufov-training", name: "Campo Visual (UFOV)", category: "advanced", description: "Diga o que apareceu no centro e onde surgiu o alvo na borda, num piscar de olhos. Inspirado na tarefa de campo visual usada no estudo ACTIVE." }
    ],
    musical: [
        { id: "rhythm-challenge", name: "Desafio de Ritmo", category: "musical", description: "Ouça o ritmo e reproduza-o tocando na tela, no tempo certo." },
        { id: "melody-memory", name: "Memória de Melodia", category: "musical", description: "Ouça a sequência de notas e toque-a de volta no piano." }
    ],
};

const LOADERS = {
    memory: () => import('./memory.js').then(m => m.memory),
    logic: () => import('./logic.js').then(m => m.logic),
    problems: () => import('./problems.js').then(m => m.problems),
    speed: () => import('./speed.js').then(m => m.speed),
    attention: () => import('./attention.js').then(m => m.attention),
    patterns: () => import('./patterns.js').then(m => m.patterns),
    spatial: () => import('./spatial.js').then(m => [m.rotation, m.opSpan]),
    nback: () => import('./nback.js').then(m => [m.nback]),
    mot: () => import('./mot.js').then(m => [m.mot]),
    ufov: () => import('./ufov.js').then(m => [m.ufov]),
    rhythm: () => import('../musical/rhythm.js').then(m => [m.rhythm]),
    melody: () => import('../musical/melody.js').then(m => [m.melody])
};

const SOURCE = {
    'operation-span': 'spatial', 'mental-rotation': 'spatial',
    'dual-nback': 'nback', 'mot-tracking': 'mot', 'ufov-training': 'ufov',
    'rhythm-challenge': 'rhythm', 'melody-memory': 'melody'
};

export function allCatalog() {
    return Object.values(CATALOG).flat();
}

export function catalogEntry(id) {
    return allCatalog().find(e => e.id === id);
}

/** Baixa e devolve o exercício completo (com init). */
export async function loadExercise(id) {
    const entry = catalogEntry(id);
    if (!entry) return null;
    const list = await LOADERS[SOURCE[id] || entry.category]();
    return list.find(e => e.id === id) || null;
}
