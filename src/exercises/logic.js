import * as utils from '../core/utils.js';
/**
 * MindForge - Logic Exercises
 * 1. Sequência Numérica (Number Sequence)
 * 2. Matriz de Padrões (Pattern Matrix)
 * 3. Analogias (Word Analogy)
 */

export const logic = [
    {
        id: 'number-sequence',
        name: 'Sequência Numérica',
        description: 'Descubra a regra por trás da sequência e escreva o próximo número.',
        category: 'logic',
        icon: '🔢',
        init(container, difficulty, onComplete) {
            const totalRounds = difficulty === 1 ? 8 : difficulty === 2 ? 10 : 12;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            function generateSequence() {
                const patterns = [];

                // Addition: a, a+d, a+2d, ...
                const d = Math.floor(Math.random() * 8) + 2;
                const startA = Math.floor(Math.random() * 20) + 1;
                patterns.push({
                    seq: Array.from({ length: 5 }, (_, i) => startA + d * i),
                    miss: Math.floor(Math.random() * 3) + 1 // hide index 1-3
                });

                // Multiplication: a, a*r, a*r^2, ...
                const r = [2, 3][Math.floor(Math.random() * 2)];
                const startM = Math.floor(Math.random() * 4) + 1;
                patterns.push({
                    seq: Array.from({ length: 5 }, (_, i) => startM * Math.pow(r, i)),
                    miss: Math.floor(Math.random() * 3) + 1
                });

                // Squares: 1, 4, 9, 16, 25
                const sq = Math.floor(Math.random() * 3) + 1;
                patterns.push({
                    seq: Array.from({ length: 5 }, (_, i) => Math.pow(sq + i, 2)),
                    miss: Math.floor(Math.random() * 3) + 1
                });

                // Fibonacci-like
                const fib1 = Math.floor(Math.random() * 5) + 1;
                const fib2 = Math.floor(Math.random() * 5) + 1;
                const fibSeq = [fib1, fib2];
                for (let i = 2; i < 6; i++) fibSeq.push(fibSeq[i - 1] + fibSeq[i - 2]);
                patterns.push({
                    seq: fibSeq.slice(0, 5),
                    miss: Math.floor(Math.random() * 3) + 1
                });

                // Subtraction
                const subD = Math.floor(Math.random() * 6) + 3;
                const startS = 50 + Math.floor(Math.random() * 30);
                patterns.push({
                    seq: Array.from({ length: 5 }, (_, i) => startS - subD * i),
                    miss: Math.floor(Math.random() * 3) + 1
                });

                // Alternating add
                const alt1 = Math.floor(Math.random() * 5) + 1;
                const alt2 = Math.floor(Math.random() * 5) + 2;
                const altStart = Math.floor(Math.random() * 10) + 1;
                const altSeq = [altStart];
                for (let i = 1; i < 5; i++) altSeq.push(altSeq[i - 1] + (i % 2 === 1 ? alt1 : alt2));
                patterns.push({
                    seq: altSeq,
                    miss: Math.floor(Math.random() * 3) + 1
                });

                if (difficulty >= 2) {
                    // Cubes
                    const cb = Math.floor(Math.random() * 2) + 1;
                    patterns.push({
                        seq: Array.from({ length: 5 }, (_, i) => Math.pow(cb + i, 3)),
                        miss: Math.floor(Math.random() * 3) + 1
                    });

                    // Triangular numbers
                    const tri = Math.floor(Math.random() * 2) + 1;
                    patterns.push({
                        seq: Array.from({ length: 5 }, (_, i) => {
                            const n = tri + i;
                            return (n * (n + 1)) / 2;
                        }),
                        miss: Math.floor(Math.random() * 3) + 1
                    });
                }

                return patterns[Math.floor(Math.random() * patterns.length)];
            }

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    const score = Math.round((correct / totalRounds) * 100);
                    return onComplete({
                        score,
                        correct,
                        total: totalRounds,
                        time,
                        detail: `${correct}/${totalRounds} corretas`
                    });
                }

                round++;
                const { seq, miss } = generateSequence();
                const answer = seq[miss];
                const displayed = seq.map((n, i) => i === miss ? '?' : n);

                // Generate options
                const opts = new Set([answer]);
                while (opts.size < 4) {
                    const offset = (Math.floor(Math.random() * 10) + 1) * (Math.random() > 0.5 ? 1 : -1);
                    const wrong = answer + offset;
                    if (wrong > 0 && wrong !== answer) opts.add(wrong);
                }
                const options = utils.shuffleArray([...opts]);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos: <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Qual número completa a sequência?</p>
                        <div class="sequence-display">
                            ${displayed.map(n => n === '?'
                                ? `<span class="sequence-blank">?</span>`
                                : `<span>${n}</span>`
                            ).join('<span class="sequence-arrow">→</span>')}
                        </div>
                        <div class="options-grid">
                            ${options.map(o => `<button class="option-btn" data-value="${o}">${o}</button>`).join('')}
                        </div>
                    </div>
                `;

                container.querySelector('.options-grid').addEventListener('click', (e) => {
                    const btn = e.target.closest('.option-btn');
                    if (!btn || btn.classList.contains('correct') || btn.classList.contains('wrong')) return;

                    const val = parseInt(btn.dataset.value);
                    if (val === answer) {
                        btn.classList.add('correct');
                        correct++;
                    } else {
                        btn.classList.add('wrong');
                        container.querySelector(`[data-value="${answer}"]`).classList.add('correct');
                    }

                    utils.registerTimer(setTimeout(() => showRound(), 800));
                });
            }

            showRound();
        }
    },
    {
        id: 'pattern-matrix',
        name: 'Matriz de Padrões',
        description: 'Ache a regra que liga as formas e escolha a peça que falta.',
        category: 'logic',
        icon: '🔲',
        init(container, difficulty, onComplete) {
            const totalRounds = difficulty === 1 ? 6 : difficulty === 2 ? 8 : 10;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            const shapes = ['●', '■', '▲', '◆', '★', '⬟'];
            const colors = ['#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e', '#3b82f6'];

            function generatePattern() {
                // Simple pattern: each row has same shape, change color per column
                // OR each column has same color, shape changes per row
                const type = Math.floor(Math.random() * 3);

                if (type === 0) {
                    // Shape changes per row, color changes per column
                    const rowShapes = utils.shuffleArray(shapes).slice(0, 3);
                    const colColors = utils.shuffleArray(colors).slice(0, 3);
                    const grid = [];
                    for (let r = 0; r < 3; r++) {
                        for (let c = 0; c < 3; c++) {
                            grid.push({ shape: rowShapes[r], color: colColors[c] });
                        }
                    }
                    const answer = grid[8]; // bottom-right
                    return { grid: grid.map((g, i) => i === 8 ? null : g), answer };
                } else if (type === 1) {
                    // Same shape, size increases (small, medium, large) per row
                    const sizes = ['1.2rem', '1.8rem', '2.4rem'];
                    const rowColors = utils.shuffleArray(colors).slice(0, 3);
                    const shape = shapes[Math.floor(Math.random() * shapes.length)];
                    const grid = [];
                    for (let r = 0; r < 3; r++) {
                        for (let c = 0; c < 3; c++) {
                            grid.push({ shape, color: rowColors[r], size: sizes[c] });
                        }
                    }
                    const answer = grid[8];
                    return { grid: grid.map((g, i) => i === 8 ? null : g), answer };
                } else {
                    // Each row same color, each column same shape
                    const colShapes = utils.shuffleArray(shapes).slice(0, 3);
                    const rowColors = utils.shuffleArray(colors).slice(0, 3);
                    const grid = [];
                    for (let r = 0; r < 3; r++) {
                        for (let c = 0; c < 3; c++) {
                            grid.push({ shape: colShapes[c], color: rowColors[r] });
                        }
                    }
                    const answer = grid[8];
                    return { grid: grid.map((g, i) => i === 8 ? null : g), answer };
                }
            }

            function renderCell(item) {
                if (!item) return `<div style="border: 2px dashed var(--violet-500); border-radius: 8px; display:flex;align-items:center;justify-content:center;color:var(--violet-400);font-size:1.5rem;">?</div>`;
                const size = item.size || '1.8rem';
                return `<div style="display:flex;align-items:center;justify-content:center;background:var(--bg-glass);border:1px solid var(--border-glass);border-radius:8px;font-size:${size};color:${item.color};">${item.shape}</div>`;
            }

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    const score = Math.round((correct / totalRounds) * 100);
                    return onComplete({ score, correct, total: totalRounds, time, detail: `${correct}/${totalRounds} corretas` });
                }

                round++;
                const { grid, answer } = generatePattern();

                // Generate wrong options
                const generateWrong = () => {
                    const wrongShapes = utils.shuffleArray(shapes);
                    const wrongColors = utils.shuffleArray(colors);
                    return {
                        shape: wrongShapes[0],
                        color: wrongColors[0],
                        size: answer.size
                    };
                };

                const wrongOptions = [];
                while (wrongOptions.length < 3) {
                    const w = generateWrong();
                    if (w.shape !== answer.shape || w.color !== answer.color) {
                        wrongOptions.push(w);
                    }
                }

                const options = utils.shuffleArray([answer, ...wrongOptions]);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos: <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <p style="color: var(--text-secondary); margin-bottom: var(--sp-md);">Qual forma completa a matriz?</p>
                        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;max-width:220px;margin-bottom:var(--sp-xl);">
                            ${grid.map(cell => `<div style="aspect-ratio:1;">${renderCell(cell)}</div>`).join('')}
                        </div>
                        <div class="options-grid" style="max-width:300px;">
                            ${options.map((o, i) => `
                                <button class="option-btn" data-idx="${i}" style="font-size:${o.size || '1.8rem'};color:${o.color};">
                                    ${o.shape}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `;

                container.querySelector('.options-grid').addEventListener('click', (e) => {
                    const btn = e.target.closest('.option-btn');
                    if (!btn) return;
                    const idx = parseInt(btn.dataset.idx);
                    const chosen = options[idx];

                    if (chosen.shape === answer.shape && chosen.color === answer.color) {
                        btn.classList.add('correct');
                        correct++;
                    } else {
                        btn.classList.add('wrong');
                    }
                    utils.registerTimer(setTimeout(() => showRound(), 700));
                });
            }

            showRound();
        }
    },
    {
        id: 'word-analogy',
        name: 'Analogias',
        description: 'A está para B assim como C está para quê? Ache a relação e complete.',
        category: 'logic',
        icon: '🔗',
        init(container, difficulty, onComplete) {
            const totalRounds = difficulty === 1 ? 8 : difficulty === 2 ? 10 : 12;
            let round = 0;
            let correct = 0;
            const startTime = Date.now();

            const analogies = [
                { a: 'Cachorro', b: 'Animal', c: 'Rosa', answer: 'Flor', wrongs: ['Carro', 'Mesa', 'Água'] },
                { a: 'Dia', b: 'Noite', c: 'Quente', answer: 'Frio', wrongs: ['Sol', 'Verão', 'Rápido'] },
                { a: 'Olho', b: 'Ver', c: 'Ouvido', answer: 'Ouvir', wrongs: ['Falar', 'Correr', 'Comer'] },
                { a: 'Livro', b: 'Ler', c: 'Música', answer: 'Ouvir', wrongs: ['Dançar', 'Pintar', 'Jogar'] },
                { a: 'Braço', b: 'Corpo', c: 'Roda', answer: 'Carro', wrongs: ['Bicicleta', 'Motor', 'Pé'] },
                { a: 'Gato', b: 'Miar', c: 'Cão', answer: 'Latir', wrongs: ['Correr', 'Morder', 'Nadar'] },
                { a: 'Professor', b: 'Escola', c: 'Médico', answer: 'Hospital', wrongs: ['Remédio', 'Doença', 'Paciente'] },
                { a: 'Peixe', b: 'Nadar', c: 'Pássaro', answer: 'Voar', wrongs: ['Cantar', 'Ninho', 'Ovo'] },
                { a: 'Inverno', b: 'Frio', c: 'Verão', answer: 'Calor', wrongs: ['Praia', 'Sol', 'Férias'] },
                { a: 'Pintor', b: 'Quadro', c: 'Escritor', answer: 'Livro', wrongs: ['Caneta', 'Papel', 'Escola'] },
                { a: 'Mão', b: 'Luva', c: 'Pé', answer: 'Meia', wrongs: ['Sapato', 'Perna', 'Chão'] },
                { a: 'Fogo', b: 'Cinza', c: 'Gelo', answer: 'Água', wrongs: ['Frio', 'Neve', 'Vapor'] },
                { a: 'Brasil', b: 'País', c: 'São Paulo', answer: 'Cidade', wrongs: ['Estado', 'Bairro', 'Rua'] },
                { a: 'Avião', b: 'Céu', c: 'Submarino', answer: 'Mar', wrongs: ['Terra', 'Rio', 'Lago'] },
                { a: 'Farinha', b: 'Pão', c: 'Uva', answer: 'Vinho', wrongs: ['Suco', 'Fruta', 'Geleia'] },
                { a: 'Lápis', b: 'Escrever', c: 'Tesoura', answer: 'Cortar', wrongs: ['Colar', 'Rasgar', 'Dobrar'] },
                { a: 'Leão', b: 'Selva', c: 'Pinguim', answer: 'Antártida', wrongs: ['Ártico', 'Polo', 'Neve'] },
                { a: 'Rápido', b: 'Devagar', c: 'Alto', answer: 'Baixo', wrongs: ['Grande', 'Pesado', 'Forte'] },
                { a: 'Estrela', b: 'Noite', c: 'Nuvem', answer: 'Dia', wrongs: ['Chuva', 'Céu', 'Sol'] },
                { a: 'Tela', b: 'TV', c: 'Teclado', answer: 'Computador', wrongs: ['Mouse', 'Celular', 'Monitor'] }
            ];

            const shuffled = utils.shuffleArray(analogies);

            function showRound() {
                if (round >= totalRounds) {
                    const time = Math.round((Date.now() - startTime) / 1000);
                    const score = Math.round((correct / totalRounds) * 100);
                    return onComplete({ score, correct, total: totalRounds, time, detail: `${correct}/${totalRounds} corretas` });
                }

                const q = shuffled[round % shuffled.length];
                round++;

                const options = utils.shuffleArray([q.answer, ...q.wrongs.slice(0, 3)]);

                container.innerHTML = `
                    <div class="exercise-score-bar">
                        <span>Rodada: <span class="score-value">${round}/${totalRounds}</span></span>
                        <span>Acertos: <span class="score-value">${correct}</span></span>
                    </div>
                    <div class="exercise-area">
                        <div class="analogy-text">
                            <span class="analogy-highlight">${q.a}</span> está para <span class="analogy-highlight">${q.b}</span>
                            <br>assim como<br>
                            <span class="analogy-highlight">${q.c}</span> está para <span class="analogy-question">?</span>
                        </div>
                        <div class="options-grid">
                            ${options.map(o => `<button class="option-btn" data-value="${o}">${o}</button>`).join('')}
                        </div>
                    </div>
                `;

                container.querySelector('.options-grid').addEventListener('click', (e) => {
                    const btn = e.target.closest('.option-btn');
                    if (!btn) return;

                    if (btn.dataset.value === q.answer) {
                        btn.classList.add('correct');
                        correct++;
                    } else {
                        btn.classList.add('wrong');
                        container.querySelector(`[data-value="${q.answer}"]`).classList.add('correct');
                    }
                    utils.registerTimer(setTimeout(() => showRound(), 700));
                });
            }

            showRound();
        }
    }
];
