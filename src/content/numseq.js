/**
 * Sequências numéricas com regra e explicação, por nível de carga.
 * Puro (sorteio por parâmetro) para testar.
 */
const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53];

const RULES = {
    1: [
        (rng) => { const d = int(rng, 2, 9), s = int(rng, 1, 20); return { seq: [0, 1, 2, 3, 4, 5].map(i => s + d * i), why: `Soma ${d} a cada passo.` }; },
        (rng) => { const d = int(rng, 3, 8), s = int(rng, 50, 80); return { seq: [0, 1, 2, 3, 4, 5].map(i => s - d * i), why: `Tira ${d} a cada passo.` }; },
        (rng) => { const s = int(rng, 1, 5); return { seq: [0, 1, 2, 3, 4, 5].map(i => s * 2 ** i), why: 'Dobra a cada passo.' }; },
        (rng) => { const a = int(rng, 1, 4), b = int(rng, 5, 9), s = int(rng, 1, 10); const q = [s]; for (let i = 1; i < 6; i++) q.push(q[i - 1] + (i % 2 ? a : b)); return { seq: q, why: `Soma ${a} e ${b}, alternando.` }; }
    ],
    2: [
        (rng) => { const s = int(rng, 1, 4); return { seq: [0, 1, 2, 3, 4, 5].map(i => (s + i) ** 2), why: 'São quadrados perfeitos em ordem.' }; },
        (rng) => { const s = int(rng, 1, 3); return { seq: [0, 1, 2, 3, 4, 5].map(i => s * 3 ** i), why: 'Triplica a cada passo.' }; },
        (rng) => { const q = [int(rng, 1, 4), int(rng, 2, 6)]; for (let i = 2; i < 6; i++) q.push(q[i - 1] + q[i - 2]); return { seq: q, why: 'Cada número é a soma dos dois anteriores.' }; },
        (rng) => { const s = int(rng, 1, 10), k = int(rng, 1, 3); const q = [s]; for (let i = 1; i < 6; i++) q.push(q[i - 1] + k * i); return { seq: q, why: `A diferença cresce de ${k} em ${k}.` }; },
        (rng) => { const s = int(rng, 1, 4); const q = [s]; for (let i = 1; i < 6; i++) q.push(q[i - 1] * 2 + 1); return { seq: q, why: 'Dobra e soma 1.' }; }
    ],
    3: [
        (rng) => { const s = int(rng, 1, 3); return { seq: [0, 1, 2, 3, 4, 5].map(i => (s + i) ** 3), why: 'São cubos perfeitos em ordem.' }; },
        (rng) => { const s = int(rng, 1, 4); return { seq: [0, 1, 2, 3, 4, 5].map(i => { const n = s + i; return n * (n + 1) / 2; }), why: 'Números triangulares: a diferença cresce de 1 em 1.' }; },
        (rng) => { const a = int(rng, 1, 5), b = int(rng, 20, 30), da = int(rng, 2, 4), db = int(rng, 1, 3); return { seq: [0, 1, 2, 3, 4, 5].map(i => i % 2 ? b - db * ((i - 1) / 2) : a + da * (i / 2)), why: `Duas sequências intercaladas: uma sobe ${da}, a outra desce ${db}.` }; },
        (rng) => { const s = int(rng, 0, 6); return { seq: PRIMES.slice(s, s + 6), why: 'São números primos em ordem.' }; },
        (rng) => { const s = int(rng, 2, 6); const q = [s]; for (let i = 1; i < 6; i++) q.push(i % 2 ? q[i - 1] * 2 : q[i - 1] - 3); return { seq: q, why: 'Dobra, tira 3, e repete.' }; },
        (rng) => { const s = int(rng, 1, 5); const q = [s]; for (let i = 1; i < 6; i++) q.push(q[i - 1] + 2 ** i); return { seq: q, why: 'A diferença dobra a cada passo.' }; }
    ]
};

export function numSeqTier(level) {
    const l = Math.max(1, Math.min(20, Math.round(Number(level) || 1)));
    return l <= 6 ? 1 : l <= 13 ? 2 : 3;
}

/**
 * { shown (com null na lacuna), answer, options (4), why }.
 * Nível 1 pergunta o próximo número; acima, a lacuna pode cair no meio.
 */
export function generateNumSeq(tier, rng = Math.random) {
    const list = RULES[tier] || RULES[1];
    const { seq, why } = list[Math.floor(rng() * list.length)](rng);
    const miss = tier === 1 ? 5 : int(rng, 2, 5);
    const answer = seq[miss];
    const prevDiff = Math.abs(seq[miss - 1] - seq[miss - 2]) || 1;
    const candidates = [
        seq[miss - 1] + (seq[miss - 1] - seq[miss - 2]), // repetir a última diferença
        answer + 1, answer - 1, answer + 2, answer - 2,
        answer + prevDiff, answer - prevDiff, answer * 2, answer + 10
    ];
    const opts = new Set([answer]);
    for (const c of candidates.sort(() => rng() - 0.5)) {
        if (opts.size >= 4) break;
        if (Number.isInteger(c) && c >= 0 && c !== answer) opts.add(c);
    }
    const options = [...opts].sort(() => rng() - 0.5);
    return { shown: seq.map((n, i) => i === miss ? null : n), answer, options, why };
}
