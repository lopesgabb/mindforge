// @vitest-environment happy-dom
/**
 * Teste de fumaça: monta cada exercício numa página simulada, deixa o tempo correr
 * e confere que nada quebra. Não substitui jogar no navegador, mas pega erros de
 * script, elementos que não existem e timers que estouram.
 */
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { Exercises } from './index.js';
import { clearTimers } from '../core/utils.js';

class FakeAudioContext {
    constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
    resume() {}
    createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: { setValueAtTime() {}, value: 0 }, type: 'sine' }; }
    createGain() { return { connect() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, value: 1 } }; }
}

const all = Object.values(Exercises).flat();
const THRESHOLD = ['dual-nback', 'sequence-recall', 'number-memory', 'ufov-training'];

beforeEach(() => {
    vi.useFakeTimers();
    window.AudioContext = FakeAudioContext;
    HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => ({}) });
    document.body.innerHTML = '<div id="root"></div>';
});

afterEach(() => {
    clearTimers();
    vi.useRealTimers();
});

describe('cada exercício monta e roda sem erro', () => {
    for (const ex of all) {
        for (const difficulty of [1, 3]) {
            test(`${ex.id} (dificuldade ${difficulty})`, async () => {
                const root = document.getElementById('root');
                const errors = [];
                const onError = (e) => errors.push(e.error || e.message);
                window.addEventListener('error', onError);
                ex.init(root, difficulty, () => {});
                expect(root.innerHTML.length).toBeGreaterThan(0);
                await vi.advanceTimersByTimeAsync(15_000);
                // clica em algo clicável para passar pelos handlers
                root.querySelector('button, .memory-card, .simon-btn, .option-btn, .schulte-cell, .focus-cell')?.click();
                await vi.advanceTimersByTimeAsync(5_000);
                window.removeEventListener('error', onError);
                expect(errors).toEqual([]);
            });
        }
    }
});

describe('exercícios de limiar aceitam o nível da carga', () => {
    for (const id of THRESHOLD) {
        test(`${id} com nível 12`, async () => {
            const ex = all.find(e => e.id === id);
            const root = document.getElementById('root');
            ex.init(root, 2, () => {}, { level: 12 });
            await vi.advanceTimersByTimeAsync(3_000);
            expect(root.innerHTML.length).toBeGreaterThan(0);
        });
    }

    test('Dual N-Back no nível 10 começa com N = 3', async () => {
        const ex = all.find(e => e.id === 'dual-nback');
        const root = document.getElementById('root');
        ex.init(root, 1, () => {}, { level: 10 });
        expect(root.querySelector('#nback-level').textContent).toBe('3');
    });

    test('Memória Numérica no nível 9 mostra 7 dígitos e dá nota 0 se errar de cara', async () => {
        const ex = all.find(e => e.id === 'number-memory');
        const root = document.getElementById('root');
        let result;
        ex.init(root, 1, (r) => { result = r; }, { level: 9 });
        expect(root.querySelector('#number-show').textContent).toHaveLength(7);
        await vi.advanceTimersByTimeAsync(5_000);
        root.querySelector('#number-input').value = '0';
        root.querySelector('#number-submit').click();
        await vi.advanceTimersByTimeAsync(1_000);
        expect(result.score).toBe(0);
    });
});

describe('cada exercício joga do começo ao fim nas cargas 1, 8 e 20', () => {
    const CLICKABLE = 'button:not([disabled]), .memory-card, .simon-btn, .nback-cell';
    for (const ex of all) {
        for (const level of [1, 8, 20]) {
            test(`${ex.id} na carga ${level}`, async () => {
                const root = document.getElementById('root');
                const errors = [];
                const onError = (e) => errors.push(e.error || e.message);
                window.addEventListener('error', onError);
                let result = null;
                ex.init(root, 2, (r) => { result = r; }, { level });
                for (let step = 0; step < 400 && !result; step++) {
                    const items = [...root.querySelectorAll(CLICKABLE)];
                    const el = items[Math.floor(Math.random() * items.length)];
                    if (el) {
                        el.dispatchEvent(new Event('pointerdown', { bubbles: true }));
                        el.click();
                    }
                    const input = root.querySelector('input:not([disabled])');
                    if (input && step % 3 === 0) {
                        input.value = '7';
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
                    }
                    await vi.advanceTimersByTimeAsync(700);
                }
                window.removeEventListener('error', onError);
                expect(errors).toEqual([]);
                if (result) {
                    expect(Number.isFinite(result.score)).toBe(true);
                    expect(result.score).toBeGreaterThanOrEqual(0);
                    expect(result.score).toBeLessThanOrEqual(100);
                }
            }, 30_000);
        }
    }
});
