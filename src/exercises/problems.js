import { escapeHTML } from '../core/utils.js';
import { levelForDifficulty } from '../training/params.js';
import { pickProblems, parseAnswer, seededRng } from '../content/problems.js';
import { toRoman } from '../ui/roman.js';

/**
 * Nous: problemas
 * 1. Problemas de Matemática
 * 2. Problemas de Lógica
 * Três problemas por sessão, sem relógio. A dica vale meio ponto, e depois de cada
 * resposta aparece a solução passo a passo.
 */

const KIND_LABEL = { math: 'Matemática', logic: 'Lógica' };
const PER_SESSION = 3;
const SEEN_KEY = 'mindforge_problems_seen';
const SEEN_MAX = 40;

function storage() {
    try { return window.localStorage; } catch { return null; }
}

/** Ids dos problemas vistos há pouco, do mais antigo ao mais novo. */
export function readSeen() {
    try {
        const list = JSON.parse(storage()?.getItem(SEEN_KEY) || '[]');
        return Array.isArray(list) ? list.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,64}$/.test(id)).slice(-SEEN_MAX) : [];
    } catch {
        return [];
    }
}

function remember(ids) {
    try {
        const list = [...readSeen().filter(id => !ids.includes(id)), ...ids].slice(-SEEN_MAX);
        storage()?.setItem(SEEN_KEY, JSON.stringify(list));
    } catch { /* sem armazenamento: só não evita repetição */ }
}

const answerText = (p) => `${typeof p.answer === 'number' ? p.answer.toLocaleString('pt-BR') : p.answer}${p.unit ? ` ${p.unit}` : ''}`;

/**
 * Mostra um problema e chama done(credit, right, hinted) quando a pessoa sai da solução.
 * credit: 1 se acertou sem dica, 0,5 com dica, 0 se errou.
 */
export function renderProblem(container, problem, { label, round = 1, total = 1, correct = 0 }, done) {
    const isNumber = problem.type === 'number';
    container.innerHTML = `
        ${total > 1 ? `
        <div class="exercise-score-bar">
            <span>Problema <span class="score-value">${round}/${total}</span></span>
            <span>Acertos <span class="score-value">${correct}</span></span>
        </div>` : ''}
        <div class="exercise-area riddle problem">
            <div class="eyebrow">${escapeHTML(label)}</div>
            <p class="problem-text">${escapeHTML(problem.text)}</p>
            ${isNumber ? `
            <form class="riddle-form" id="problem-form">
                <label class="sr-only" for="problem-input">Sua resposta${problem.unit ? `, em ${escapeHTML(problem.unit)}` : ''}</label>
                <div class="problem-input-row">
                    <input type="text" inputmode="decimal" class="math-input" id="problem-input" placeholder="Sua resposta" autocomplete="off" maxlength="24">
                    ${problem.unit ? `<span class="problem-unit" aria-hidden="true">${escapeHTML(problem.unit)}</span>` : ''}
                </div>
                <button class="btn btn-primary btn-block" type="submit">Responder</button>
            </form>` : `
            <div class="options-grid problem-options" role="group" aria-label="Opções de resposta">
                ${problem.options.map((o, i) => `<button type="button" class="option-btn" data-index="${i}">${escapeHTML(o)}</button>`).join('')}
            </div>`}
            <button type="button" class="btn btn-ghost btn-block problem-hint-btn" id="problem-hint">Ver uma dica <span class="problem-hint-cost">vale meio ponto</span></button>
            <p class="problem-hint hidden" id="problem-hint-text" role="status"></p>
            <div id="problem-feedback" class="riddle-feedback hidden" role="status"></div>
        </div>
    `;

    let hinted = false;
    let answered = false;
    const hintBtn = container.querySelector('#problem-hint');
    const hintText = container.querySelector('#problem-hint-text');
    const feedback = container.querySelector('#problem-feedback');

    hintBtn.addEventListener('click', () => {
        if (answered) return;
        hinted = true;
        hintBtn.remove();
        hintText.textContent = problem.hint;
        hintText.classList.remove('hidden');
    }, { once: true });

    function finish(right) {
        if (answered) return;
        answered = true;
        hintBtn.remove();
        container.querySelectorAll('#problem-form input, #problem-form button, .problem-options button').forEach(el => { el.disabled = true; });
        feedback.classList.remove('hidden');
        feedback.classList.add(right ? 'correct' : 'wrong');
        feedback.innerHTML = `
            <p class="riddle-verdict">${right ? (hinted ? 'Isso mesmo, com a ajuda da dica.' : 'Isso mesmo.') : 'Não foi dessa vez.'}</p>
            ${right ? '' : `<p>A resposta é <strong>${escapeHTML(answerText(problem))}</strong>.</p>`}
            <div class="eyebrow problem-steps-title">Solução</div>
            <ol class="problem-steps">
                ${problem.steps.map(s => `<li>${escapeHTML(s)}</li>`).join('')}
            </ol>
            <button class="btn btn-primary btn-block" type="button" id="problem-next">Continuar</button>
        `;
        const next = feedback.querySelector('#problem-next');
        next.focus();
        next.addEventListener('click', () => done(right ? (hinted ? 0.5 : 1) : 0, right, hinted), { once: true });
    }

    if (isNumber) {
        const form = container.querySelector('#problem-form');
        const input = container.querySelector('#problem-input');
        input.focus();
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const value = parseAnswer(input.value);
            if (value === null) { input.focus(); return; }
            finish(value === problem.answer);
        });
    } else {
        const box = container.querySelector('.problem-options');
        box.addEventListener('click', (event) => {
            const btn = event.target.closest('.option-btn');
            if (!btn || answered) return;
            const chosen = problem.options[Number(btn.dataset.index)];
            const right = chosen === problem.answer;
            btn.classList.add(right ? 'correct' : 'wrong');
            if (!right) {
                const i = problem.options.indexOf(problem.answer);
                box.querySelector(`[data-index="${i}"]`)?.classList.add('correct');
            }
            finish(right);
        });
    }
}

function session(kind) {
    return function init(container, difficulty, onComplete, opts = {}) {
        const level = opts.level || levelForDifficulty(difficulty);
        const problems = pickProblems(kind, level, Math.random, readSeen(), PER_SESSION);
        remember(problems.map(p => p.id));
        const startTime = Date.now();
        let index = 0, credit = 0, right = 0, hints = 0;

        function next() {
            if (index >= problems.length) {
                const total = problems.length;
                return onComplete({
                    score: Math.round((credit / total) * 100),
                    correct: right, total,
                    time: Math.round((Date.now() - startTime) / 1000),
                    detail: `${right} de ${total} problemas resolvidos${hints ? `, ${hints} com dica` : ''}`
                });
            }
            const problem = problems[index++];
            renderProblem(container, problem, {
                label: `${KIND_LABEL[kind]} · Problema ${toRoman(index)}`,
                round: index, total: problems.length, correct: right
            }, (c, ok, hinted) => {
                credit += c;
                if (ok) right++;
                if (ok && hinted) hints++;
                window.scrollTo?.(0, 0);
                next();
            });
        }
        next();
    };
}

export const problems = [
    {
        id: 'math-problems',
        name: 'Problemas de Matemática',
        description: 'Problemas com história para montar a conta: idades, geometria, contagem, velocidades. Cada um vem com a solução passo a passo.',
        category: 'problems',
        icon: '',
        init: session('math')
    },
    {
        id: 'logic-problems',
        name: 'Problemas de Lógica',
        description: 'Dedução, quebra-cabeças clássicos e pegadinhas de raciocínio, com a solução explicada passo a passo.',
        category: 'problems',
        icon: '',
        init: session('logic')
    }
];

/** Problema do dia: o mesmo para todo mundo na data, na carga da pessoa. */
export function playDailyProblem(container, { kind, level, seed }, onComplete) {
    const [problem] = pickProblems(kind, level, seededRng(seed), [], 1);
    const startTime = Date.now();
    renderProblem(container, problem, { label: `Problema do dia · ${KIND_LABEL[kind]}` }, (credit, right, hinted) => onComplete({
        score: Math.round(credit * 100),
        correct: right ? 1 : 0,
        total: 1,
        time: Math.round((Date.now() - startTime) / 1000),
        detail: right ? (hinted ? 'Problema resolvido com dica' : 'Problema resolvido') : 'Problema não resolvido'
    }));
}
