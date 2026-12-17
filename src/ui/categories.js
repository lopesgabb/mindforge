/**
 * Nous: Category Metadata & Settings Helpers
 */
import { allCatalog, catalogEntry } from '../exercises/catalog.js';

export const CATEGORIES = {
    memory: { name: 'Memória', word: 'mnéme', icon: '<i class="ph ph-brain"></i>', color: '#8b5cf6', desc: 'Guardar, segurar e devolver o que você viu.' },
    logic: { name: 'Lógica', word: 'lógos', icon: '<i class="ph ph-puzzle-piece"></i>', color: '#3b82f6', desc: 'Achar a regra escondida e seguir o fio do raciocínio.' },
    problems: { name: 'Problemas', word: 'problēma', icon: '<i class="ph ph-compass-tool"></i>', color: '#3b82f6', desc: 'Problemas de matemática e de lógica para resolver com calma, com a solução explicada.' },
    speed: { name: 'Velocidade', word: 'táchos', icon: '<i class="ph ph-lightning"></i>', color: '#f59e0b', desc: 'Pensar rápido sem perder a precisão.' },
    attention: { name: 'Atenção', word: 'prosoché', icon: '<i class="ph ph-target"></i>', color: '#ef4444', desc: 'Manter o foco e ignorar o que distrai.' },
    patterns: { name: 'Padrões', word: 'schéma', icon: '<i class="ph ph-magnifying-glass"></i>', color: '#06b6d4', desc: 'Ver a forma por trás do que muda.' },
    advanced: { name: 'Avançado', word: 'áskesis', icon: '<i class="ph ph-dna"></i>', color: '#8b5cf6', desc: 'Tarefas exigentes, tiradas de pesquisas sobre cognição.' },
    musical: { name: 'Ritmo e som', word: 'rhythmós', icon: '<i class="ph ph-music-note"></i>', color: '#f59e0b', desc: 'Memória auditiva e tempo: ouvir, guardar e repetir.' }
};

export const DISCLAIMER = 'O Nous é um app de treino mental. Os exercícios se inspiram em tarefas usadas em pesquisas sobre cognição, mas não tratam nem previnem doenças e não substituem acompanhamento médico.';

export function normalizeDifficulty(value) {
    const difficulty = Number.parseInt(value, 10);
    return [1, 2, 3].includes(difficulty) ? difficulty : 1;
}

export function getAllExercises() {
    return allCatalog();
}

export function findExercise(id) {
    return catalogEntry(id);
}

export function formatDuration(seconds) {
    if (!seconds || seconds === 0) return '0s';
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}min`;
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
}
