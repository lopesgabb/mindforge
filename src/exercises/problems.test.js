// @vitest-environment happy-dom
import { describe, test, expect, beforeEach } from 'vitest';
import { problems, renderProblem, playDailyProblem, readSeen } from './problems.js';

const numberProblem = {
    id: 'teste-numero', kind: 'math', type: 'number', answer: 1024, unit: 'cm',
    text: 'Quanto é 2 elevado a 10?', hint: 'Dobre 10 vezes.', steps: ['2, 4, 8, …', 'Dá 1024.']
};
const choiceProblem = {
    id: 'teste-escolha', kind: 'logic', type: 'choice', answer: 'Segundo', options: ['Primeiro', 'Segundo', 'Terceiro'],
    text: 'Você passa o segundo colocado. Em que lugar fica?', hint: 'Tomou o lugar de quem?', steps: ['Você toma o lugar dele.', 'Fica em segundo.']
};

function submit(root, value) {
    root.querySelector('#problem-input').value = value;
    root.querySelector('#problem-form').dispatchEvent(new Event('submit', { cancelable: true }));
}

beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    localStorage.clear();
});

describe('tela de problema', () => {
    test('acerto sem dica vale 1 e mostra a solução', () => {
        const root = document.getElementById('root');
        let got = null;
        renderProblem(root, numberProblem, { label: 'Teste' }, (...args) => { got = args; });
        submit(root, '1.024');
        expect(root.querySelector('.riddle-feedback').classList.contains('correct')).toBe(true);
        expect(root.querySelectorAll('.problem-steps li').length).toBe(2);
        root.querySelector('#problem-next').click();
        expect(got).toEqual([1, true, false]);
    });

    test('a dica faz o acerto valer meio ponto', () => {
        const root = document.getElementById('root');
        let got = null;
        renderProblem(root, numberProblem, { label: 'Teste' }, (...args) => { got = args; });
        root.querySelector('#problem-hint').click();
        expect(root.querySelector('#problem-hint-text').textContent).toBe('Dobre 10 vezes.');
        submit(root, '1024');
        root.querySelector('#problem-next').click();
        expect(got).toEqual([0.5, true, true]);
    });

    test('erro mostra a resposta certa; texto sem número não conta como resposta', () => {
        const root = document.getElementById('root');
        let got = null;
        renderProblem(root, numberProblem, { label: 'Teste' }, (...args) => { got = args; });
        submit(root, 'não sei');
        expect(root.querySelector('#problem-feedback').classList.contains('hidden')).toBe(true);
        submit(root, '1000');
        expect(root.querySelector('#problem-feedback').textContent).toContain('1.024 cm');
        root.querySelector('#problem-next').click();
        expect(got).toEqual([0, false, false]);
    });

    test('múltipla escolha marca a certa quando erra', () => {
        const root = document.getElementById('root');
        let got = null;
        renderProblem(root, choiceProblem, { label: 'Teste' }, (...args) => { got = args; });
        const wrong = [...root.querySelectorAll('.option-btn')].find(b => b.textContent === 'Primeiro');
        wrong.click();
        expect(wrong.classList.contains('wrong')).toBe(true);
        const right = [...root.querySelectorAll('.option-btn')].find(b => b.textContent === 'Segundo');
        expect(right.classList.contains('correct')).toBe(true);
        root.querySelector('#problem-next').click();
        expect(got).toEqual([0, false, false]);
    });

    test('texto do problema é escapado', () => {
        const root = document.getElementById('root');
        renderProblem(root, { ...numberProblem, text: '<img src=x onerror=alert(1)>' }, { label: 'Teste' }, () => {});
        expect(root.querySelector('img')).toBeNull();
    });
});

describe('sessões de problemas', () => {
    for (const ex of problems) {
        test(`${ex.id}: três problemas, nota de 0 a 100, e guarda os vistos`, () => {
            const root = document.getElementById('root');
            let result = null;
            ex.init(root, 2, (r) => { result = r; }, { level: 12 });
            for (let i = 0; i < 3; i++) {
                if (root.querySelector('#problem-form')) submit(root, '0');
                else root.querySelector('.option-btn').click();
                root.querySelector('#problem-next').click();
            }
            expect(result.total).toBe(3);
            expect(result.score).toBeGreaterThanOrEqual(0);
            expect(result.score).toBeLessThanOrEqual(100);
            expect(readSeen().length).toBe(3);
        });
    }

    test('problema do dia: um só, com a mesma semente dando o mesmo texto', () => {
        const root = document.getElementById('root');
        let result = null;
        playDailyProblem(root, { kind: 'math', level: 8, seed: 20261217 }, (r) => { result = r; });
        const text = root.querySelector('.problem-text').textContent;
        if (root.querySelector('#problem-form')) submit(root, '0'); else root.querySelector('.option-btn').click();
        root.querySelector('#problem-next').click();
        expect(result.total).toBe(1);
        playDailyProblem(root, { kind: 'math', level: 8, seed: 20261217 }, () => {});
        expect(root.querySelector('.problem-text').textContent).toBe(text);
    });
});
