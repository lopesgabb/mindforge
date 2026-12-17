import { describe, it, expect } from 'vitest';
import {
    PROBLEM_BANK, PROBLEM_KINDS, eligible, buildProblem, pickProblems, parseAnswer, seededRng,
    pythagoreanFromPrime, lastDigit, trailingZeros, pageDigits, clockAngle, snailDay, choose, weighings, factorize
} from './problems.js';

const hasNumber = (text, n) => {
    const forms = [String(n), Number(n).toLocaleString('pt-BR')];
    return forms.some(f => new RegExp(`(^|[^\\d])${f.replace(/\./g, '\\.')}([^\\d]|$)`).test(text));
};

describe('banco de problemas', () => {
    it('tem matemática e lógica, com ids únicos e válidos', () => {
        expect(PROBLEM_KINDS).toEqual(['math', 'logic']);
        const ids = PROBLEM_KINDS.flatMap(k => PROBLEM_BANK[k].map(e => e.id));
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(id).toMatch(/^[a-z0-9-]{1,64}$/);
        expect(PROBLEM_BANK.math.length).toBeGreaterThanOrEqual(25);
        expect(PROBLEM_BANK.logic.length).toBeGreaterThanOrEqual(25);
    });

    it('toda carga de 1 a 20 tem pelo menos 4 problemas de cada tipo', () => {
        for (const kind of PROBLEM_KINDS) {
            for (let level = 1; level <= 20; level++) {
                expect(eligible(kind, level).length, `${kind} na carga ${level}`).toBeGreaterThanOrEqual(4);
            }
        }
    });

    it('cada problema sai completo, com resposta coerente com a solução', () => {
        for (const kind of PROBLEM_KINDS) {
            for (const entry of PROBLEM_BANK[kind]) {
                expect(entry.min).toBeGreaterThanOrEqual(1);
                expect(entry.max).toBeLessThanOrEqual(20);
                for (let level = entry.min; level <= entry.max; level++) {
                    for (let seed = 1; seed <= 12; seed++) {
                        const p = buildProblem(entry, kind, level, seededRng(seed * 97 + level));
                        const all = [p.text, p.hint, ...p.steps].join(' | ');
                        const where = `${p.id} carga ${level} semente ${seed}`;
                        expect(p.text.length, where).toBeGreaterThan(15);
                        expect(p.hint.length, where).toBeGreaterThan(5);
                        expect(p.steps.length, where).toBeGreaterThanOrEqual(2);
                        expect(all, where).not.toMatch(/NaN|undefined|Infinity|\[object/);
                        if (p.type === 'number') {
                            expect(Number.isInteger(p.answer), where).toBe(true);
                            expect(p.answer, where).toBeGreaterThanOrEqual(0);
                            expect(hasNumber(p.steps.join(' '), p.answer), `${where}: resposta ${p.answer} não aparece na solução`).toBe(true);
                        } else {
                            expect(p.type).toBe('choice');
                            expect(p.options).toContain(p.answer);
                            expect(new Set(p.options).size).toBe(p.options.length);
                            expect(p.options.length).toBeGreaterThanOrEqual(3);
                            expect(p.options.length).toBeLessThanOrEqual(4);
                        }
                    }
                }
            }
        }
    });

    it('sorteia problemas diferentes e evita os vistos há pouco', () => {
        const rng = seededRng(7);
        const first = pickProblems('math', 10, rng, [], 3);
        expect(new Set(first.map(p => p.id)).size).toBe(3);
        const seen = first.map(p => p.id);
        const second = pickProblems('math', 10, rng, seen, 3);
        for (const p of second) expect(seen).not.toContain(p.id);
    });

    it('o mesmo número de sorteio dá o mesmo problema', () => {
        const a = pickProblems('logic', 9, seededRng(2026), [], 1)[0];
        const b = pickProblems('logic', 9, seededRng(2026), [], 1)[0];
        expect(a).toEqual(b);
    });
});

describe('contas por trás dos geradores', () => {
    it('triângulo retângulo com cateto primo: único trio de lados inteiros', () => {
        for (const p of [3, 5, 7, 11, 13, 17, 19, 23]) {
            const { leg, hyp } = pythagoreanFromPrime(p);
            expect(p * p + leg * leg).toBe(hyp * hyp);
            const found = [];
            for (let b = 1; b <= p * p; b++) {
                const c = Math.round(Math.sqrt(p * p + b * b));
                if (c * c === p * p + b * b) found.push([b, c]);
            }
            expect(found).toEqual([[leg, hyp]]);
        }
        expect(pythagoreanFromPrime(7)).toEqual({ leg: 24, hyp: 25 });
    });

    it('último algarismo confere com a potência calculada', () => {
        for (const base of [2, 3, 7, 8, 9]) {
            for (let exp = 1; exp <= 140; exp++) {
                const real = Number((BigInt(base) ** BigInt(exp)) % 10n);
                expect(lastDigit(base, exp).digit, `${base}^${exp}`).toBe(real);
            }
        }
    });

    it('zeros do fatorial conferem com o fatorial calculado', () => {
        let f = 1n;
        for (let n = 1; n <= 150; n++) {
            f *= BigInt(n);
            const zeros = f.toString().match(/0*$/)[0].length;
            expect(trailingZeros(n).zeros, `${n}!`).toBe(zeros);
        }
    });

    it('algarismos das páginas conferem com a contagem direta', () => {
        let digits = 0;
        for (let p = 1; p <= 999; p++) {
            digits += String(p).length;
            expect(pageDigits(p)).toBe(digits);
        }
    });

    it('ângulo do relógio', () => {
        expect(clockAngle(3, 0)).toBe(90);
        expect(clockAngle(6, 0)).toBe(180);
        expect(clockAngle(9, 0)).toBe(90);
        expect(clockAngle(3, 30)).toBe(75);
        expect(clockAngle(12, 30)).toBe(165);
        for (let h = 1; h <= 11; h++) for (let m = 0; m < 60; m += 2) {
            const a = clockAngle(h, m);
            expect(Number.isInteger(a)).toBe(true);
            expect(a).toBeGreaterThanOrEqual(0);
            expect(a).toBeLessThanOrEqual(180);
        }
    });

    it('lesma no poço confere com a simulação', () => {
        for (let D = 4; D <= 30; D++) for (let u = 2; u <= 6; u++) for (let d = 1; d < u; d++) {
            let h = 0, day = 0;
            while (true) { day++; h += u; if (h >= D) break; h -= d; }
            expect(snailDay(D, u, d), `${D} ${u} ${d}`).toBe(day);
        }
    });

    it('combinações, pesagens, fatoração e cubo pintado', () => {
        expect(choose(6, 3)).toBe(20);
        expect(choose(10, 4)).toBe(210);
        expect([3, 4, 9, 10, 27, 28, 81, 100].map(weighings)).toEqual([1, 2, 2, 3, 3, 4, 4, 5]);
        expect(factorize(12)).toBe('2² × 3');
        expect(factorize(360)).toBe('2³ × 3² × 5');
        for (let n = 3; n <= 9; n++) {
            const m = n - 2;
            expect(8 + 12 * m + 6 * m * m + m ** 3).toBe(n ** 3);
        }
    });
});

describe('leitura da resposta digitada', () => {
    it('aceita pontos de milhar, espaços, unidades e vírgula', () => {
        expect(parseAnswer('25')).toBe(25);
        expect(parseAnswer(' 25 cm ')).toBe(25);
        expect(parseAnswer('1.024')).toBe(1024);
        expect(parseAnswer('312.211')).toBe(312211);
        expect(parseAnswer('1 024')).toBe(1024);
        expect(parseAnswer('0,5')).toBe(0.5);
        expect(parseAnswer('-3')).toBe(-3);
        expect(parseAnswer('R$ 99')).toBe(99);
        expect(parseAnswer('abc')).toBeNull();
        expect(parseAnswer('')).toBeNull();
    });
});
