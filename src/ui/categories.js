/**
 * MindForge - Category Metadata & Settings Helpers
 */
import { Exercises } from '../exercises/index.js';

export const CATEGORIES = {
    memory: { name: 'Memória', icon: '<i class="ph ph-brain"></i>', color: '#8b5cf6', desc: 'Treine sua capacidade de memorização' },
    logic: { name: 'Lógica', icon: '<i class="ph ph-puzzle-piece"></i>', color: '#3b82f6', desc: 'Desenvolva o raciocínio lógico' },
    speed: { name: 'Velocidade', icon: '<i class="ph ph-lightning"></i>', color: '#f59e0b', desc: 'Aumente sua velocidade mental' },
    attention: { name: 'Atenção', icon: '<i class="ph ph-target"></i>', color: '#ef4444', desc: 'Melhore foco e concentração' },
    patterns: { name: 'Padrões', icon: '<i class="ph ph-magnifying-glass"></i>', color: '#06b6d4', desc: 'Reconheça padrões visuais' },
    advanced: { name: 'Avançado', icon: '<i class="ph ph-dna"></i>', color: '#8b5cf6', desc: 'Exercícios com base científica comprovada' },
    musical: { name: 'Musical', icon: '<i class="ph ph-music-note"></i>', color: '#f59e0b', desc: 'Treino rítmico e auditivo — ativa todo o córtex' }
};

export const DISCLAIMER = 'MindForge é uma ferramenta de condicionamento mental e estilo de vida integrado. Os exercícios são baseados em pesquisa científica publicada, mas não substituem acompanhamento médico profissional.';

export function normalizeDifficulty(value) {
    const difficulty = Number.parseInt(value, 10);
    return [1, 2, 3].includes(difficulty) ? difficulty : 1;
}

export function getAllExercises() {
    const exercises = [];
    Object.keys(Exercises).forEach(cat => {
        exercises.push(...Exercises[cat]);
    });
    return exercises;
}

export function findExercise(id) {
    return getAllExercises().find(e => e.id === id);
}

export function formatDuration(seconds) {
    if (!seconds || seconds === 0) return '0s';
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}min`;
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
}
