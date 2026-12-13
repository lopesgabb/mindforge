import { describe, it, expect } from 'vitest';
import { Exercises } from './index.js';
import { CATALOG, loadExercise } from './catalog.js';

describe('catálogo', () => {
    it('bate com os exercícios (id, nome, área, descrição)', () => {
        const strip = (o) => Object.fromEntries(Object.entries(o).map(([k, l]) =>
            [k, l.map(e => ({ id: e.id, name: e.name, category: e.category, description: e.description }))]));
        expect(CATALOG).toEqual(strip(Exercises));
    });
    it('carrega cada exercício sob demanda', async () => {
        for (const e of Object.values(CATALOG).flat()) {
            const ex = await loadExercise(e.id);
            expect(ex?.id).toBe(e.id);
            expect(typeof ex.init).toBe('function');
        }
    });
});

describe('ids do catálogo', () => {
    it('só letras minúsculas, números e hífen (o backup recusa o resto)', () => {
        for (const e of Object.values(CATALOG).flat()) expect(e.id).toMatch(/^[a-z0-9-]{1,64}$/);
    });
});
