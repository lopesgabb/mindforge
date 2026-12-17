/**
 * Banco de problemas de matemática e de lógica, com solução passo a passo.
 *
 * Cada entrada vale para uma faixa de carga [min, max] (1 a 20) e gera um problema:
 *   { id, kind, text, type: 'number' | 'choice', answer, options?, unit?, hint, steps[] }
 * Os geradores calculam a resposta a partir dos próprios números sorteados, então a
 * resposta e a solução nunca divergem. Módulo puro (sorteio por parâmetro) para testar.
 */

const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const fmt = (n) => Number(n).toLocaleString('pt-BR');
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map(d => SUP[d]).join('');
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a / gcd(a, b)) * b;

function shuffle(list, rng) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

/** Opções de múltipla escolha: a certa mais até três erradas, sem repetir, embaralhadas. */
function withOptions(answer, wrongs, rng) {
    const set = [answer];
    for (const w of wrongs) if (!set.includes(w) && set.length < 4) set.push(w);
    return shuffle(set, rng);
}

/** Fatoração em primos escrita como "2² × 3". */
export function factorize(n) {
    const parts = [];
    let rest = n;
    for (let p = 2; p * p <= rest; p++) {
        let e = 0;
        while (rest % p === 0) { rest /= p; e++; }
        if (e) parts.push(e > 1 ? `${p}${sup(e)}` : `${p}`);
    }
    if (rest > 1) parts.push(String(rest));
    return parts.join(' × ');
}

// ---------- Funções puras usadas pelos geradores (e conferidas nos testes) ----------

/** Triângulo retângulo com cateto primo ímpar p e lados inteiros: o único é (p, (p²−1)/2, (p²+1)/2). */
export function pythagoreanFromPrime(p) {
    return { leg: (p * p - 1) / 2, hyp: (p * p + 1) / 2 };
}

/** Último algarismo de base^exp e o ciclo dos últimos algarismos. */
export function lastDigit(base, exp) {
    const cycle = [];
    let d = base % 10;
    while (!cycle.includes(d)) { cycle.push(d); d = (d * base) % 10; }
    const r = exp % cycle.length;
    return { digit: cycle[(r + cycle.length - 1) % cycle.length], cycle, rest: r };
}

/** Quantos zeros no fim de n!. */
export function trailingZeros(n) {
    const terms = [];
    for (let p = 5; p <= n; p *= 5) terms.push(Math.floor(n / p));
    return { zeros: terms.reduce((s, t) => s + t, 0), terms };
}

/** Algarismos para numerar as páginas de 1 a p. */
export function pageDigits(p) {
    if (p <= 9) return p;
    if (p <= 99) return 9 + 2 * (p - 9);
    return 189 + 3 * (p - 99);
}

/** Menor ângulo entre os ponteiros às h:m (m par para o resultado ser inteiro). */
export function clockAngle(h, m) {
    const diff = Math.abs((30 * (h % 12) + m / 2) - 6 * m);
    return Math.min(diff, 360 - diff);
}

/** Dia em que a lesma sai do poço de D metros, subindo u de dia e escorregando d de noite. */
export function snailDay(D, u, d) {
    if (u >= D) return 1;
    return Math.ceil((D - u) / (u - d)) + 1;
}

/** Combinação C(n, k). */
export function choose(n, k) {
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return Math.round(r);
}

/** Menor número de pesagens para achar a moeda mais pesada entre n. */
export function weighings(n) {
    let k = 0;
    while (3 ** k < n) k++;
    return k;
}

const DAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const numa = (day) => (day === 'domingo' || day === 'sábado' ? `num ${day}` : `numa ${day}`);
const NAMES = ['Ana', 'Bia', 'Caio', 'Davi', 'Elisa', 'Fábio', 'Gil', 'Helena', 'Iara', 'Júlio'];

// ---------- Matemática ----------

const MATH = [
    {
        id: 'consecutivos', min: 1, max: 8,
        make(rng, level) {
            const k = level <= 4 ? 3 : int(rng, 3, 5);
            const x = int(rng, 2, 10 + level * 3);
            const extra = (k * (k - 1)) / 2;
            const S = k * x + extra;
            return {
                text: `A soma de ${k} números inteiros consecutivos é ${S}. Qual é o maior deles?`,
                type: 'number', answer: x + k - 1,
                hint: `O número do meio fica perto de ${S} ÷ ${k}.`,
                steps: [
                    `Chame o menor de n. Os ${k} números são n, n + 1, …, n + ${k - 1}.`,
                    `A soma é ${k}n + ${extra} = ${S}.`,
                    `Então ${k}n = ${S - extra}, e n = ${x}.`,
                    `O maior é ${x} + ${k - 1} = ${x + k - 1}.`
                ]
            };
        }
    },
    {
        id: 'pensei-num-numero', min: 1, max: 8,
        make(rng, level) {
            const x = int(rng, 2, 5 + level * 2);
            const a = int(rng, 2, level < 4 ? 5 : 9);
            const b = int(rng, 1, 20 + level * 2);
            if (level <= 4) {
                const c = a * x + b;
                return {
                    text: `Pensei num número, multipliquei por ${a} e somei ${b}. Deu ${c}. Em que número pensei?`,
                    type: 'number', answer: x,
                    hint: 'Desfaça as contas de trás para a frente.',
                    steps: [
                        'Desfaça as contas na ordem contrária, trocando cada uma pela oposta.',
                        `Tire o que foi somado: ${c} − ${b} = ${c - b}.`,
                        `Divida pelo que foi multiplicado: ${c - b} ÷ ${a} = ${x}.`
                    ]
                };
            }
            const d = int(rng, 1, 15);
            const c = (x + b) * a - d;
            return {
                text: `Pensei num número, somei ${b}, multipliquei o resultado por ${a} e tirei ${d}. Deu ${c}. Em que número pensei?`,
                type: 'number', answer: x,
                hint: 'Desfaça as contas de trás para a frente.',
                steps: [
                    'Desfaça as contas na ordem contrária, trocando cada uma pela oposta.',
                    `Devolva o que foi tirado: ${c} + ${d} = ${c + d}.`,
                    `Divida pelo que foi multiplicado: ${c + d} ÷ ${a} = ${x + b}.`,
                    `Tire o que foi somado: ${x + b} − ${b} = ${x}.`
                ]
            };
        }
    },
    {
        id: 'idades-soma', min: 1, max: 7,
        make(rng, level) {
            const y = int(rng, 3, 10 + level * 2);
            const D = int(rng, 2, 9 + level);
            const S = 2 * y + D;
            return {
                text: `Ana e Bia têm, juntas, ${S} anos. Ana é ${D} anos mais velha que Bia. Quantos anos tem Bia?`,
                type: 'number', answer: y,
                hint: 'Tire a diferença da soma antes de dividir por 2.',
                steps: [
                    `Sem os ${D} anos a mais de Ana, as duas somariam ${S} − ${D} = ${S - D}.`,
                    `Aí teriam a mesma idade: ${S - D} ÷ 2 = ${y}.`,
                    `Bia tem ${y} e Ana tem ${y + D}. Confira: ${y} + ${y + D} = ${S}.`
                ]
            };
        }
    },
    {
        id: 'retangulo', min: 1, max: 8,
        make(rng, level) {
            const a = int(rng, 2, 6 + level);
            const b = int(rng, a + 1, a + 8);
            const P = 2 * (a + b);
            return {
                text: `Um retângulo tem perímetro de ${P} cm, e um dos lados mede ${a} cm. Qual é a área, em cm²?`,
                type: 'number', answer: a * b, unit: 'cm²',
                hint: 'Metade do perímetro é a soma de dois lados vizinhos.',
                steps: [
                    `Metade do perímetro é a soma de dois lados vizinhos: ${P} ÷ 2 = ${a + b}.`,
                    `O outro lado mede ${a + b} − ${a} = ${b} cm.`,
                    `Área = ${a} × ${b} = ${a * b} cm².`
                ]
            };
        }
    },
    {
        id: 'postes', min: 2, max: 10,
        make(rng, level) {
            const d = pick(rng, [2, 3, 4, 5, 10]);
            const n = int(rng, 4, 8 + level);
            const L = d * n;
            if (level >= 6 && rng() < 0.5) {
                return {
                    text: `Uma pista circular de ${L} m terá uma bandeira a cada ${d} m. Quantas bandeiras serão colocadas?`,
                    type: 'number', answer: n,
                    hint: 'Num círculo, o último trecho termina na primeira bandeira.',
                    steps: [
                        `${L} ÷ ${d} = ${n} trechos entre bandeiras.`,
                        'No círculo, o último trecho termina na primeira bandeira, então há uma bandeira por trecho.',
                        `São ${n} bandeiras.`
                    ]
                };
            }
            return {
                text: `Uma cerca reta de ${L} m terá um poste a cada ${d} m, contando as duas pontas. Quantos postes serão usados?`,
                type: 'number', answer: n + 1,
                hint: 'Desenhe uma cerca de 3 m com um poste a cada metro e conte.',
                steps: [
                    `${L} ÷ ${d} = ${n} trechos entre postes.`,
                    'Numa linha reta há sempre um poste a mais que trechos, por causa da ponta final.',
                    `${n} + 1 = ${n + 1} postes.`
                ]
            };
        }
    },
    {
        id: 'apertos-de-mao', min: 3, max: 12,
        make(rng, level) {
            const n = int(rng, 4, 6 + level);
            const h = (n * (n - 1)) / 2;
            return {
                text: `Numa reunião com ${n} pessoas, cada uma aperta a mão de cada outra uma única vez. Quantos apertos de mão acontecem?`,
                type: 'number', answer: h,
                hint: 'Conte as mãos que cada pessoa aperta e veja se algum aperto foi contado duas vezes.',
                steps: [
                    `Cada pessoa aperta ${n - 1} mãos: ${n} × ${n - 1} = ${n * (n - 1)}.`,
                    'Assim, cada aperto foi contado duas vezes, uma por pessoa.',
                    `${n * (n - 1)} ÷ 2 = ${h} apertos.`
                ]
            };
        }
    },
    {
        id: 'apertos-inverso', min: 9, max: 20,
        make(rng, level) {
            const n = int(rng, 6, 10 + level);
            const h = (n * (n - 1)) / 2;
            return {
                text: `Numa festa houve ${h} apertos de mão, e cada convidado cumprimentou cada outro uma vez. Quantos convidados havia?`,
                type: 'number', answer: n,
                hint: 'Com n pessoas, os apertos são n × (n − 1) ÷ 2.',
                steps: [
                    'Com n pessoas, os apertos são n × (n − 1) ÷ 2.',
                    `Então n × (n − 1) = ${2 * h}.`,
                    `Procure dois números seguidos com esse produto: ${n} × ${n - 1} = ${2 * h}.`,
                    `Eram ${n} convidados.`
                ]
            };
        }
    },
    {
        id: 'galinhas-coelhos', min: 4, max: 14,
        make(rng, level) {
            const c = int(rng, 2, 6 + level);
            const r = int(rng, 2, 6 + level);
            const H = c + r;
            const L = 2 * c + 4 * r;
            return {
                text: `Num quintal há galinhas e coelhos. Contei ${H} cabeças e ${L} patas. Quantos coelhos há?`,
                type: 'number', answer: r,
                hint: 'Imagine que todos os bichos são galinhas e veja quantas patas sobram.',
                steps: [
                    `Se todos fossem galinhas, haveria ${H} × 2 = ${2 * H} patas.`,
                    `Sobram ${L} − ${2 * H} = ${L - 2 * H} patas.`,
                    `Cada coelho tem 2 patas a mais que uma galinha: ${L - 2 * H} ÷ 2 = ${r} coelhos.`,
                    `E ${H} − ${r} = ${c} galinhas.`
                ]
            };
        }
    },
    {
        id: 'torneio', min: 3, max: 10,
        make(rng, level) {
            const n = int(rng, 8, 20 + level * 4);
            return {
                text: `Um torneio de tênis tem ${n} jogadores e é eliminatório: quem perde sai, e não há empate. Quantas partidas são jogadas até sair o campeão?`,
                type: 'number', answer: n - 1,
                hint: 'Pense em quantos jogadores precisam perder.',
                steps: [
                    'Cada partida elimina exatamente um jogador.',
                    `No fim só sobra o campeão, então ${n - 1} jogadores foram eliminados.`,
                    `Logo foram ${n - 1} partidas, seja qual for o chaveamento.`
                ]
            };
        }
    },
    {
        id: 'trens', min: 5, max: 14,
        make(rng, level) {
            const t = int(rng, 2, 5);
            const v1 = 10 * int(rng, 4, 6 + Math.floor(level / 3));
            const v2 = 10 * int(rng, 3, 9);
            const D = t * (v1 + v2);
            return {
                text: `Duas cidades ficam a ${D} km uma da outra. Sai um trem de cada cidade, ao mesmo tempo, um em direção ao outro: um a ${v1} km/h e o outro a ${v2} km/h. Em quantas horas eles se encontram?`,
                type: 'number', answer: t, unit: 'horas',
                hint: 'A cada hora, quanto a distância entre eles diminui?',
                steps: [
                    `A cada hora, a distância entre eles cai ${v1} + ${v2} = ${v1 + v2} km.`,
                    `${D} ÷ ${v1 + v2} = ${t} horas.`
                ]
            };
        }
    },
    {
        id: 'torneiras', min: 8, max: 18,
        make(rng) {
            const [a, b] = pick(rng, [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [6, 30], [12, 36], [15, 30], [8, 24], [5, 20], [9, 18], [24, 40], [12, 60]]);
            const T = lcm(a, b);
            const ans = (a * b) / (a + b);
            return {
                text: `Uma torneira enche um tanque em ${a} horas; outra enche o mesmo tanque em ${b} horas. Abertas juntas, em quantas horas enchem o tanque?`,
                type: 'number', answer: ans, unit: 'horas',
                hint: 'Imagine um tanque com um número de litros que seja múltiplo das duas durações.',
                steps: [
                    `Imagine um tanque de ${T} litros, múltiplo de ${a} e de ${b}.`,
                    `A primeira põe ${T / a} litros por hora; a segunda, ${T / b}.`,
                    `Juntas, põem ${T / a + T / b} litros por hora.`,
                    `${T} ÷ ${T / a + T / b} = ${ans} horas.`
                ]
            };
        }
    },
    {
        id: 'aumento-desconto', min: 7, max: 16,
        make(rng) {
            const k = int(rng, 2, 30);
            const P = 100 * k;
            const p = pick(rng, [10, 20, 30, 50]);
            const up = (P * (100 + p)) / 100;
            const off = (up * p) / 100;
            const final = up - off;
            return {
                text: `Uma loja aumentou em ${p}% o preço de um produto de R$ ${fmt(P)}. Depois, deu ${p}% de desconto sobre o novo preço. Quanto o produto custa agora, em reais?`,
                type: 'number', answer: final, unit: 'reais',
                hint: 'O desconto é calculado sobre o preço já aumentado.',
                steps: [
                    `Com o aumento de ${p}%, o preço foi para R$ ${fmt(P)} + R$ ${fmt(P * p / 100)} = R$ ${fmt(up)}.`,
                    `O desconto de ${p}% é sobre R$ ${fmt(up)}: tira R$ ${fmt(off)}.`,
                    `Fica R$ ${fmt(final)}, menos que no começo, porque o desconto incidiu sobre um valor maior.`
                ]
            };
        }
    },
    {
        id: 'media-notas', min: 4, max: 12,
        make(rng, level) {
            const n = level <= 6 ? 4 : int(rng, 4, 7);
            let a = 0, x = 0;
            for (let tries = 0; tries < 50; tries++) {
                a = int(rng, 4, 8);
                const xs = [];
                for (let v = 0; v <= 10; v++) if ((n * a + v) % (n + 1) === 0 && v !== a) xs.push(v);
                if (xs.length) { x = pick(rng, xs); break; }
            }
            if ((n * a + x) % (n + 1) !== 0) { a = 6; x = 1; while ((n * a + x) % (n + 1) !== 0) x++; }
            const b = (n * a + x) / (n + 1);
            return {
                text: `A média de ${n} provas de Caio foi ${a}. Depois da prova seguinte, a média das ${n + 1} provas passou a ser ${b}. Quanto ele tirou nessa última prova?`,
                type: 'number', answer: x,
                hint: 'Transforme cada média numa soma de notas.',
                steps: [
                    `${n} provas com média ${a} somam ${n} × ${a} = ${n * a}.`,
                    `${n + 1} provas com média ${b} somam ${n + 1} × ${b} = ${(n + 1) * b}.`,
                    `A última prova vale a diferença: ${(n + 1) * b} − ${n * a} = ${x}.`
                ]
            };
        }
    },
    {
        id: 'pitagoras', min: 6, max: 20,
        make(rng, level) {
            const p = pick(rng, level <= 9 ? [3, 5, 7] : level <= 14 ? [7, 11, 13] : [13, 17, 19, 23]);
            const { leg, hyp } = pythagoreanFromPrime(p);
            const askHyp = rng() < 0.6;
            return {
                text: `Um triângulo retângulo tem um cateto de ${p} cm. Os outros dois lados também medem um número inteiro de centímetros. Quanto mede ${askHyp ? 'a hipotenusa' : 'o outro cateto'}?`,
                type: 'number', answer: askHyp ? hyp : leg, unit: 'cm',
                hint: 'Escreva c² − b² como (c − b) × (c + b).',
                steps: [
                    `Pitágoras: ${p}² + b² = c², então c² − b² = ${p * p}.`,
                    `c² − b² = (c − b) × (c + b): dois números inteiros cujo produto é ${p * p}.`,
                    `Como ${p} é primo, só há 1 × ${p * p} e ${p} × ${p}. O segundo faria c − b = c + b, o que é impossível. Então c − b = 1 e c + b = ${p * p}.`,
                    `Somando as duas: 2c = ${p * p + 1}, então c = ${hyp}. E b = ${leg}.`,
                    `Confira: ${p}² + ${leg}² = ${p * p} + ${fmt(leg * leg)} = ${fmt(hyp * hyp)} = ${hyp}².`
                ]
            };
        }
    },
    {
        id: 'ultimo-algarismo', min: 10, max: 20,
        make(rng, level) {
            const base = pick(rng, [2, 3, 7, 8, 9]);
            const exp = int(rng, 10, 40 + level * 5);
            const { digit, cycle, rest } = lastDigit(base, exp);
            const pos = rest === 0 ? cycle.length : rest;
            return {
                text: `Qual é o último algarismo de ${base}${sup(exp)}?`,
                type: 'number', answer: digit,
                hint: `Calcule ${base}¹, ${base}², ${base}³ e ${base}⁴ olhando só o último algarismo.`,
                steps: [
                    `Os últimos algarismos das potências de ${base} se repetem: ${cycle.join(', ')}, ${cycle.join(', ')}, …`,
                    `O ciclo tem ${cycle.length} passos. ${exp} dividido por ${cycle.length} deixa resto ${rest}.`,
                    `${rest === 0 ? 'Resto 0 cai na última' : `Resto ${rest} cai na ${pos}ª`} posição do ciclo: ${digit}.`
                ]
            };
        }
    },
    {
        id: 'soma-gauss', min: 3, max: 12,
        make(rng, level) {
            const n = int(rng, 10, 20 + level * 10);
            const ans = (n * (n + 1)) / 2;
            return {
                text: `Quanto dá a soma 1 + 2 + 3 + … + ${n}?`,
                type: 'number', answer: ans,
                hint: `Junte o primeiro com o último: 1 + ${n}.`,
                steps: [
                    `Escreva a soma duas vezes, uma de trás para a frente. Cada coluna dá 1 + ${n} = ${n + 1}.`,
                    `São ${n} colunas: ${n} × ${n + 1} = ${fmt(n * (n + 1))}.`,
                    `Como a soma foi contada duas vezes, divida por 2: ${fmt(ans)}.`
                ]
            };
        }
    },
    {
        id: 'diagonais', min: 6, max: 15,
        make(rng, level) {
            const n = int(rng, 5, 8 + level);
            const NAME = { 5: 'um pentágono', 6: 'um hexágono', 8: 'um octógono', 10: 'um decágono', 12: 'um dodecágono' };
            const ans = (n * (n - 3)) / 2;
            return {
                text: `Quantas diagonais tem ${NAME[n] || `um polígono convexo de ${n} lados`}?`,
                type: 'number', answer: ans,
                hint: 'De um vértice, para quantos outros sai uma diagonal?',
                steps: [
                    `De cada vértice sai uma diagonal para cada outro vértice, menos ele mesmo e os 2 vizinhos: ${n} − 3 = ${n - 3}.`,
                    `${n} × ${n - 3} = ${n * (n - 3)}, mas assim cada diagonal foi contada pelas duas pontas.`,
                    `${n * (n - 3)} ÷ 2 = ${ans} diagonais.`
                ]
            };
        }
    },
    {
        id: 'relogio-angulo', min: 8, max: 18,
        make(rng) {
            const h = int(rng, 1, 11);
            const m = 2 * int(rng, 1, 29);
            const hourDeg = 30 * h + m / 2;
            const minDeg = 6 * m;
            const diff = Math.abs(hourDeg - minDeg);
            const ans = clockAngle(h, m);
            return {
                text: `Que ângulo, em graus, os ponteiros de um relógio formam às ${h}h${String(m).padStart(2, '0')}? Considere o menor ângulo.`,
                type: 'number', answer: ans, unit: 'graus',
                hint: 'O ponteiro das horas também anda enquanto os minutos passam.',
                steps: [
                    `O ponteiro das horas anda 30° por hora e mais 0,5° por minuto: ${h} × 30 + ${m} × 0,5 = ${hourDeg}°.`,
                    `O dos minutos anda 6° por minuto: ${m} × 6 = ${minDeg}°.`,
                    diff > 180
                        ? `A diferença é ${diff}°, mais de meia volta; o menor ângulo é 360° − ${diff}° = ${ans}°.`
                        : `A diferença é ${ans}°.`
                ]
            };
        }
    },
    {
        id: 'zeros-fatorial', min: 12, max: 20,
        make(rng, level) {
            const n = int(rng, 10, 25 + level * 6);
            const { zeros, terms } = trailingZeros(n);
            const steps = [
                'Cada zero no fim vem de um 10 = 2 × 5, e fatores 2 sobram. Basta contar os fatores 5.',
                `Múltiplos de 5 até ${n}: ${terms[0]}.`
            ];
            if (terms[1] !== undefined) steps.push(`Múltiplos de 25 trazem um 5 a mais: ${terms[1]}.`);
            if (terms[2] !== undefined) steps.push(`Múltiplos de 125, mais um: ${terms[2]}.`);
            steps.push(`Total: ${terms.length > 1 ? `${terms.join(' + ')} = ` : ''}${zeros} zeros.`);
            return {
                text: `Com quantos zeros termina ${n}!, o produto 1 × 2 × 3 × … × ${n}?`,
                type: 'number', answer: zeros,
                hint: 'Cada zero no fim vem de um par 2 × 5.',
                steps
            };
        }
    },
    {
        id: 'cubo-pintado', min: 10, max: 20,
        make(rng, level) {
            const n = int(rng, 3, 4 + Math.floor(level / 4));
            const k = pick(rng, [3, 2, 1, 0]);
            const m = n - 2;
            const DATA = {
                3: { ans: 8, label: 'exatamente 3 faces pintadas', steps: ['Só os cubinhos dos cantos têm 3 faces pintadas.', 'Um cubo tem 8 cantos, seja qual for o tamanho: 8 cubinhos.'] },
                2: { ans: 12 * m, label: 'exatamente 2 faces pintadas', steps: ['Têm 2 faces pintadas os cubinhos das arestas, sem contar os cantos.', `Cada aresta tem ${n} − 2 = ${m} desses, e o cubo tem 12 arestas.`, `12 × ${m} = ${12 * m}.`] },
                1: { ans: 6 * m * m, label: 'exatamente 1 face pintada', steps: ['Têm 1 face pintada os cubinhos do miolo de cada face.', `Em cada face, esse miolo é um quadrado de ${m} × ${m} = ${m * m}.`, `São 6 faces: 6 × ${m * m} = ${6 * m * m}.`] },
                0: { ans: m ** 3, label: 'nenhuma face pintada', steps: ['Ficam sem tinta os cubinhos de dentro, que não tocam nenhuma face.', `Eles formam um cubo de ${m} × ${m} × ${m}.`, `${m} × ${m} × ${m} = ${m ** 3}.`] }
            }[k];
            return {
                text: `Um cubo de madeira foi pintado por fora e depois cortado em ${n ** 3} cubinhos iguais (${n} × ${n} × ${n}). Quantos cubinhos têm ${DATA.label}?`,
                type: 'number', answer: DATA.ans,
                hint: 'Separe cantos, arestas, miolo das faces e o interior.',
                steps: DATA.steps
            };
        }
    },
    {
        id: 'paginas', min: 9, max: 18,
        make(rng, level) {
            const p = int(rng, 100, 140 + level * 25);
            const ans = pageDigits(p);
            return {
                text: `Para numerar as páginas de um livro, de 1 a ${p}, quantos algarismos são escritos?`,
                type: 'number', answer: ans,
                hint: 'Separe as páginas de 1, 2 e 3 algarismos.',
                steps: [
                    'Páginas 1 a 9: 9 algarismos.',
                    'Páginas 10 a 99: 90 páginas × 2 = 180 algarismos.',
                    `Páginas 100 a ${p}: ${p - 99} páginas × 3 = ${3 * (p - 99)} algarismos.`,
                    `Total: 9 + 180 + ${3 * (p - 99)} = ${fmt(ans)}.`
                ]
            };
        }
    },
    {
        id: 'paginas-inverso', min: 14, max: 20,
        make(rng, level) {
            const p = int(rng, 120, 200 + level * 30);
            const D = pageDigits(p);
            return {
                text: `Para numerar as páginas de um livro, a partir da página 1, foram usados ${fmt(D)} algarismos. Quantas páginas tem o livro?`,
                type: 'number', answer: p,
                hint: 'Quantos algarismos as páginas de 1 a 99 gastam?',
                steps: [
                    'As páginas 1 a 99 usam 9 + 180 = 189 algarismos.',
                    `Sobram ${fmt(D)} − 189 = ${fmt(D - 189)}, todos em páginas de 3 algarismos: ${fmt(D - 189)} ÷ 3 = ${p - 99} páginas.`,
                    `99 + ${p - 99} = ${p} páginas.`
                ]
            };
        }
    },
    {
        id: 'hanoi', min: 10, max: 18,
        make(rng, level) {
            const n = Math.min(10, int(rng, 3, 4 + Math.floor(level / 3)));
            const ans = 2 ** n - 1;
            return {
                text: `Na Torre de Hanói, você leva ${n} discos de um pino para outro, movendo um disco por vez e nunca pondo um disco maior sobre um menor. Qual é o menor número de movimentos?`,
                type: 'number', answer: ans,
                hint: 'Para mover o disco maior, todos os outros precisam estar no pino do meio.',
                steps: [
                    'Para mover n discos: leve os n − 1 de cima para o pino do meio, mova o maior e traga os n − 1 de volta por cima dele.',
                    'Então M(n) = 2 × M(n − 1) + 1, com M(1) = 1.',
                    'Isso dá 1, 3, 7, 15, 31, …, sempre 2ⁿ − 1.',
                    `Com ${n} discos: 2${sup(n)} − 1 = ${fmt(ans)} movimentos.`
                ]
            };
        }
    },
    {
        id: 'onibus-mmc', min: 5, max: 14,
        make(rng) {
            let a = 0, b = 0;
            for (let tries = 0; tries < 30; tries++) {
                a = int(rng, 4, 15);
                b = int(rng, a + 1, 24);
                if (b % a !== 0 && gcd(a, b) > 1) break;
            }
            const ans = lcm(a, b);
            return {
                text: `Dois ônibus saem juntos do terminal às 6h. Um parte a cada ${a} minutos, e o outro a cada ${b} minutos. Daqui a quantos minutos eles voltam a sair juntos?`,
                type: 'number', answer: ans, unit: 'minutos',
                hint: `Procure o menor número que é múltiplo de ${a} e de ${b}.`,
                steps: [
                    `Eles saem juntos de novo no primeiro tempo que é múltiplo de ${a} e de ${b}: o mínimo múltiplo comum.`,
                    `${a} = ${factorize(a)} e ${b} = ${factorize(b)}.`,
                    `O MMC usa cada primo com o maior expoente: ${factorize(ans)} = ${ans} minutos.`
                ]
            };
        }
    },
    {
        id: 'quadrados-tabuleiro', min: 12, max: 20,
        make(rng, level) {
            const n = int(rng, 3, Math.min(8, 3 + Math.floor((level - 10) / 2)));
            const terms = [];
            for (let k = n; k >= 1; k--) terms.push(k * k);
            const ans = terms.reduce((s, t) => s + t, 0);
            return {
                text: `Quantos quadrados, de qualquer tamanho, existem num tabuleiro de ${n} × ${n} casas?`,
                type: 'number', answer: ans,
                hint: 'Conte separado os quadrados de lado 1, de lado 2, e assim por diante.',
                steps: [
                    `Um quadrado de lado k cabe em (${n} − k + 1)² posições.`,
                    `Lado 1: ${n * n}; lado 2: ${(n - 1) ** 2}; …; lado ${n}: 1.`,
                    `Soma: ${terms.join(' + ')} = ${ans}.`
                ]
            };
        }
    },
    {
        id: 'caminhos-grade', min: 14, max: 20,
        make(rng, level) {
            const m = int(rng, 2, Math.min(6, 2 + Math.floor((level - 12) / 2)));
            const n = int(rng, 2, Math.min(6, 3 + Math.floor((level - 12) / 3)));
            const ans = choose(m + n, m);
            return {
                text: `Numa grade de ruas de ${m} quarteirões por ${n}, você vai de um canto ao canto oposto andando só para a direita ou para cima. Quantos caminhos diferentes existem?`,
                type: 'number', answer: ans,
                hint: 'Todo caminho tem o mesmo número de passos; muda só a ordem deles.',
                steps: [
                    `Todo caminho tem ${m} passos para a direita e ${n} para cima: ${m + n} passos.`,
                    `Um caminho é escolher quais ${m} dos ${m + n} passos vão para a direita.`,
                    `C(${m + n}, ${m}) = ${m + n}! ÷ (${m}! × ${n}!) = ${ans}.`
                ]
            };
        }
    },
    {
        id: 'multiplos-ou', min: 14, max: 20,
        make(rng) {
            const N = pick(rng, [30, 50, 60, 100, 120, 200, 300]);
            const [a, b] = pick(rng, [[2, 3], [2, 5], [3, 5], [3, 4], [4, 6], [6, 10], [4, 10]]);
            const l = lcm(a, b);
            const fa = Math.floor(N / a), fb = Math.floor(N / b), fl = Math.floor(N / l);
            return {
                text: `Quantos números de 1 a ${N} são múltiplos de ${a} ou de ${b} (ou dos dois)?`,
                type: 'number', answer: fa + fb - fl,
                hint: 'Cuidado com quem é múltiplo dos dois ao mesmo tempo.',
                steps: [
                    `Múltiplos de ${a}: ${N} ÷ ${a} → ${fa}.`,
                    `Múltiplos de ${b}: ${N} ÷ ${b} → ${fb}.`,
                    `Os múltiplos dos dois são os múltiplos de ${l}, e foram contados duas vezes: ${fl}.`,
                    `${fa} + ${fb} − ${fl} = ${fa + fb - fl}.`
                ]
            };
        }
    },
    {
        id: 'velocidade-media', min: 12, max: 20,
        make(rng) {
            const [v1, v2] = pick(rng, [[40, 60], [30, 60], [20, 30], [60, 120], [10, 15], [12, 24], [40, 120], [30, 70], [45, 90], [36, 45]]);
            const d = lcm(v1, v2) * int(rng, 1, 2);
            const t1 = d / v1, t2 = d / v2;
            const ans = (2 * d) / (t1 + t2);
            return {
                text: `Você vai de carro até uma cidade a ${d} km, a ${v1} km/h, e volta pelo mesmo caminho a ${v2} km/h. Qual foi a velocidade média da viagem toda, em km/h?`,
                type: 'number', answer: ans, unit: 'km/h',
                hint: 'Calcule quanto tempo leva cada trecho.',
                steps: [
                    `Ida: ${d} ÷ ${v1} = ${t1} h. Volta: ${d} ÷ ${v2} = ${t2} h.`,
                    `Ao todo, ${2 * d} km em ${t1 + t2} h.`,
                    `${2 * d} ÷ ${t1 + t2} = ${ans} km/h. Não é a média simples (${fmt((v1 + v2) / 2)}), porque você passa mais tempo no trecho lento.`
                ]
            };
        }
    },
    {
        id: 'idades-vezes', min: 10, max: 20,
        make(rng) {
            let s = 8, n = 8, m = 2, k = 3;
            for (let tries = 0; tries < 200; tries++) {
                const ts = int(rng, 4, 15), tn = int(rng, 2, 12), tm = int(rng, 2, 4);
                const f = tm * (ts + tn) - tn;
                if (f % ts === 0 && f / ts >= tm + 1 && f - ts >= 18) { s = ts; n = tn; m = tm; k = f / ts; break; }
            }
            return {
                text: `Hoje, um pai tem ${k} vezes a idade do filho. Daqui a ${n} anos, terá ${m} vezes a idade do filho. Quantos anos o filho tem hoje?`,
                type: 'number', answer: s, unit: 'anos',
                hint: 'Chame a idade do filho de f e escreva as duas frases como contas.',
                steps: [
                    `Seja f a idade do filho hoje. O pai tem ${k}f.`,
                    `Daqui a ${n} anos: ${k}f + ${n} = ${m} × (f + ${n}) = ${m}f + ${m * n}.`,
                    `${k - m}f = ${m * n - n}, então f = ${s}.`,
                    `O filho tem ${s} e o pai, ${k * s}. Daqui a ${n} anos: ${k * s + n} = ${m} × ${s + n}.`
                ]
            };
        }
    }
];

// ---------- Lógica ----------

const LOGIC_GEN = [
    {
        id: 'ordem', min: 1, max: 12,
        make(rng, level) {
            const n = level <= 4 ? 3 : level <= 8 ? 4 : 5;
            const order = shuffle(NAMES, rng).slice(0, n); // do mais alto ao mais baixo
            const clues = [];
            for (let i = 0; i < n - 1; i++) {
                clues.push(rng() < 0.5
                    ? `${order[i]} é mais alto que ${order[i + 1]}`
                    : `${order[i + 1]} é mais baixo que ${order[i]}`);
            }
            const asks = [['Quem é o mais alto?', order[0]], ['Quem é o mais baixo?', order[n - 1]]];
            if (n % 2) asks.push(['Quem está exatamente no meio, em altura?', order[(n - 1) / 2]]);
            const [question, answer] = pick(rng, asks);
            return {
                text: `${shuffle(clues, rng).join('. ')}. ${question}`,
                type: 'choice', answer,
                options: withOptions(answer, shuffle(order, rng), rng),
                hint: 'Ponha os nomes numa fila, do mais alto ao mais baixo, uma pista por vez.',
                steps: [
                    `Juntando as pistas, a fila do mais alto ao mais baixo fica: ${order.join(', ')}.`,
                    `${question} ${answer}.`
                ]
            };
        }
    },
    {
        id: 'dias-semana', min: 1, max: 10,
        make(rng, level) {
            const t = int(rng, 0, 6);
            const variant = level < 4 ? 0 : int(rng, 0, 2);
            const near = (i) => [DAYS[(i + 1) % 7], DAYS[(i + 6) % 7], DAYS[(i + 2) % 7]];
            if (variant === 1) {
                const ansI = (t + 5) % 7;
                return {
                    text: `Depois de amanhã será ${DAYS[(t + 2) % 7]}. Que dia da semana foi anteontem?`,
                    type: 'choice', answer: DAYS[ansI],
                    options: withOptions(DAYS[ansI], near(ansI), rng),
                    hint: 'Descubra primeiro que dia é hoje.',
                    steps: [
                        `Se depois de amanhã é ${DAYS[(t + 2) % 7]}, hoje é ${DAYS[t]}.`,
                        `Anteontem foi dois dias antes de hoje: ${DAYS[ansI]}.`
                    ]
                };
            }
            if (variant === 2) {
                const d = int(rng, 8, 31);
                const q = Math.floor((d - 1) / 7), r = (d - 1) % 7;
                const ansI = (t + d - 1) % 7;
                return {
                    text: `O dia 1º de um mês caiu ${numa(DAYS[t])}. Em que dia da semana cai o dia ${d} desse mês?`,
                    type: 'choice', answer: DAYS[ansI],
                    options: withOptions(DAYS[ansI], near(ansI), rng),
                    hint: 'A cada 7 dias, o dia da semana se repete.',
                    steps: [
                        `Do dia 1 ao dia ${d} passam ${d - 1} dias.`,
                        `${d - 1} = 7 × ${q} + ${r}: as semanas inteiras não mudam o dia, então ande ${r} dia${r === 1 ? '' : 's'} a partir de ${DAYS[t]}.`,
                        `O dia ${d} cai ${numa(DAYS[ansI])}.`
                    ]
                };
            }
            const n = int(rng, 9, 20 + level * 10);
            const q = Math.floor(n / 7), r = n % 7;
            const ansI = (t + n) % 7;
            return {
                text: `Hoje é ${DAYS[t]}. Que dia da semana será daqui a ${n} dias?`,
                type: 'choice', answer: DAYS[ansI],
                options: withOptions(DAYS[ansI], near(ansI), rng),
                hint: 'A cada 7 dias, o dia da semana se repete.',
                steps: [
                    `${n} = 7 × ${q} + ${r}. As ${q} semanas inteiras voltam para ${DAYS[t]}.`,
                    `Basta andar ${r} dia${r === 1 ? '' : 's'} a partir de ${DAYS[t]}: ${DAYS[ansI]}.`
                ]
            };
        }
    },
    {
        id: 'lesma-poco', min: 5, max: 15,
        make(rng, level) {
            const u = int(rng, 3, 5);
            const d = int(rng, 1, u - 1);
            const D = int(rng, u + 3, 10 + level);
            const day = snailDay(D, u, d);
            const k = day - 1;
            return {
                text: `Uma lesma está no fundo de um poço de ${D} m. De dia ela sobe ${u} m; de noite, escorrega ${d} m. Em que dia ela chega à borda?`,
                type: 'number', answer: day,
                hint: 'No último dia ela sai antes de escorregar.',
                steps: [
                    `Cada dia e noite completos rendem ${u} − ${d} = ${u - d} m.`,
                    `No último dia ela sai antes da noite, então basta estar a ${D} − ${u} = ${D - u} m ou mais ao fim de uma noite.`,
                    `Isso leva ${k} dia${k === 1 ? '' : 's'} completo${k === 1 ? '' : 's'} (${k * (u - d)} m).`,
                    `No dia seguinte, o ${day}º, ela sobe ${u} m e chega à borda.`
                ]
            };
        }
    },
    {
        id: 'moeda-pesada', min: 10, max: 20,
        make(rng, level) {
            const n = pick(rng, level < 14 ? [3, 6, 8, 9, 10] : [12, 20, 27, 30, 50, 81, 100]);
            const k = weighings(n);
            return {
                text: `Você tem ${n} moedas iguais, mas uma delas é um pouco mais pesada. Com uma balança de dois pratos, sem pesos, qual é o menor número de pesagens que garante achar a moeda pesada?`,
                type: 'number', answer: k, unit: 'pesagens',
                hint: 'Uma pesagem tem três resultados possíveis, não dois.',
                steps: [
                    'Cada pesagem tem 3 resultados: pende para a esquerda, pende para a direita ou equilibra.',
                    'Divida as moedas em 3 grupos quase iguais e pese dois deles: a pesada está no prato que desceu ou, se equilibrar, no grupo de fora.',
                    'Assim cada pesagem corta as suspeitas para um terço: k pesagens resolvem até 3^k moedas.',
                    `${k > 1 ? `3${sup(k - 1)} = ${3 ** (k - 1)} < ${n} ≤ ${3 ** k} = 3${sup(k)}` : `${n} ≤ 3`}, então são ${k} pesage${k === 1 ? 'm' : 'ns'}.`
                ]
            };
        }
    },
    {
        id: 'meias-escuro', min: 3, max: 14,
        make(rng, level) {
            const variant = level < 7 ? 0 : int(rng, 0, 2);
            if (variant === 0) {
                const k = int(rng, 2, Math.min(6, 2 + Math.floor(level / 3)));
                return {
                    text: `Uma gaveta tem meias de ${k} cores, muitas de cada cor. No escuro, quantas meias você precisa tirar para garantir um par da mesma cor?`,
                    type: 'number', answer: k + 1, unit: 'meias',
                    hint: 'Pense no pior caso possível.',
                    steps: [
                        `No pior caso, as primeiras ${k} meias saem todas de cores diferentes.`,
                        `A seguinte, a ${k + 1}ª, repete uma cor com certeza.`
                    ]
                };
            }
            const b = int(rng, 4, 12), w = int(rng, 4, 12);
            if (variant === 1) {
                return {
                    text: `Uma gaveta tem ${b} meias pretas e ${w} brancas. No escuro, quantas você precisa tirar para garantir duas meias pretas?`,
                    type: 'number', answer: w + 2, unit: 'meias',
                    hint: 'Pense no pior caso possível.',
                    steps: [
                        `No pior caso, saem primeiro todas as ${w} brancas.`,
                        `Depois só restam pretas: mais 2 garantem o par. ${w} + 2 = ${w + 2}.`
                    ]
                };
            }
            const big = Math.max(b, w);
            const color = b >= w ? 'pretas' : 'brancas';
            return {
                text: `Uma gaveta tem ${b} meias pretas e ${w} brancas. No escuro, quantas você precisa tirar para garantir pelo menos uma de cada cor?`,
                type: 'number', answer: big + 1, unit: 'meias',
                hint: 'Pense no pior caso possível.',
                steps: [
                    `No pior caso, saem primeiro todas as ${big} meias ${color}.`,
                    `A seguinte já é da outra cor: ${big} + 1 = ${big + 1}.`
                ]
            };
        }
    },
    {
        id: 'conjuntos', min: 6, max: 16,
        make(rng) {
            const x = int(rng, 2, 8);
            const a = x + int(rng, 3, 12);
            const b = x + int(rng, 3, 12);
            const none = int(rng, 1, 10);
            const T = a + b - x + none;
            return {
                text: `Numa turma de ${T} alunos, ${a} jogam futebol, ${b} jogam vôlei e ${x} jogam os dois. Quantos não jogam nenhum dos dois?`,
                type: 'number', answer: none, unit: 'alunos',
                hint: 'Quem joga os dois aparece nas duas contas.',
                steps: [
                    `Quem joga pelo menos um: ${a} + ${b} − ${x} = ${a + b - x}. Os ${x} que jogam os dois foram contados duas vezes.`,
                    `${T} − ${a + b - x} = ${none} não jogam nenhum.`
                ]
            };
        }
    }
];

/** Problemas clássicos de lógica, escritos à mão, cada um com a sua solução. */
const LOGIC_FIXED = [
    { id: 'ultrapassagem', min: 1, max: 8, type: 'choice', answer: 'Segundo', options: ['Primeiro', 'Segundo', 'Terceiro'],
      text: 'Numa corrida, você ultrapassa quem está em segundo lugar. Em que posição você fica?',
      hint: 'Você tomou o lugar de quem?',
      steps: ['Quem estava em segundo passa a terceiro, e você ocupa o lugar dele.', 'Você fica em segundo; o primeiro continua na frente.'] },
    { id: 'filhas-irmao', min: 1, max: 10, type: 'number', answer: 8, unit: 'filhos',
      text: 'Uma mãe tem 7 filhas, e cada filha tem um irmão. Quantos filhos, entre meninos e meninas, ela tem?',
      hint: 'O irmão pode ser o mesmo para todas.',
      steps: ['O irmão de cada filha é o mesmo menino.', '7 filhas + 1 filho = 8 filhos.'] },
    { id: 'meses-28', min: 1, max: 8, type: 'number', answer: 12, unit: 'meses',
      text: 'Quantos meses do ano têm 28 dias?',
      hint: 'A pergunta não diz "só 28 dias".',
      steps: ['Todo mês tem pelo menos 28 dias.', 'Fevereiro é só o que não passa muito disso. A resposta é 12.'] },
    { id: 'ovelhas', min: 1, max: 8, type: 'number', answer: 9, unit: 'ovelhas',
      text: 'Um pastor tem 17 ovelhas. Todas, menos 9, fogem. Quantas ficam?',
      hint: 'Leia de novo: "todas, menos 9".',
      steps: ['"Todas, menos 9, fogem" quer dizer que 9 não fugiram.', 'Ficam 9 ovelhas.'] },
    { id: 'gatos-cantos', min: 1, max: 8, type: 'number', answer: 4, unit: 'gatos',
      text: 'Num quarto quadrado há um gato em cada canto, e cada gato vê outros 3 gatos. Quantos gatos há no quarto?',
      hint: 'Os gatos que cada um vê são os dos outros cantos.',
      steps: ['Cada gato vê os gatos dos outros 3 cantos.', 'Não há gatos extras: são 4.'] },
    { id: 'cortes-tronco', min: 1, max: 8, type: 'number', answer: 9, unit: 'cortes',
      text: 'Quantos cortes são necessários para dividir um tronco reto em 10 pedaços?',
      hint: 'Com 1 corte, quantos pedaços você tem?',
      steps: ['Cada corte aumenta em 1 o número de pedaços.', 'Começando com 1 pedaço, para chegar a 10 são 9 cortes.'] },
    { id: 'comprimidos', min: 2, max: 10, type: 'number', answer: 60, unit: 'minutos',
      text: 'Um médico receita 3 comprimidos, um a cada meia hora, começando agora. Em quantos minutos você toma o último?',
      hint: 'O primeiro é tomado agora, no minuto zero.',
      steps: ['O 1º é agora, o 2º daqui a 30 minutos e o 3º daqui a 60.', 'Entre 3 doses há só 2 intervalos: 60 minutos.'] },
    { id: 'pescaria', min: 3, max: 12, type: 'number', answer: 3, unit: 'pessoas',
      text: 'Dois pais e dois filhos foram pescar. Cada um pescou um peixe, e voltaram com 3 peixes, sem perder nenhum. Quantas pessoas pescavam?',
      hint: 'Uma pessoa pode ser pai e filho ao mesmo tempo.',
      steps: ['Eram avô, pai e neto.', 'O avô e o pai são os dois pais; o pai e o neto são os dois filhos.', 'Ao todo, 3 pessoas e 3 peixes.'] },
    { id: 'tijolo', min: 3, max: 12, type: 'number', answer: 2, unit: 'kg',
      text: 'Um tijolo pesa 1 kg mais meio tijolo. Quanto pesa um tijolo inteiro, em kg?',
      hint: 'Se o tijolo inteiro é 1 kg mais a metade dele, quanto vale a outra metade?',
      steps: ['O tijolo é feito de duas metades: uma delas vale 1 kg, a outra é "meio tijolo".', 'Então meio tijolo pesa 1 kg, e o tijolo inteiro pesa 2 kg.'] },
    { id: 'gatos-ratos', min: 4, max: 14, type: 'number', answer: 3, unit: 'gatos',
      text: '3 gatos pegam 3 ratos em 3 minutos. Quantos gatos pegam 100 ratos em 100 minutos?',
      hint: 'Quanto tempo um gato leva para pegar um rato?',
      steps: ['3 gatos pegam 3 ratos em 3 minutos: cada gato pega 1 rato a cada 3 minutos.', 'Juntos, os 3 gatos pegam 1 rato por minuto.', 'Em 100 minutos, pegam 100 ratos: bastam os mesmos 3 gatos.'] },
    { id: 'silogismo-valido', min: 4, max: 14, type: 'choice', answer: 'Nenhum golfinho é peixe',
      options: ['Nenhum golfinho é peixe', 'Alguns golfinhos são peixes', 'Todo mamífero é golfinho', 'Nada se pode concluir'],
      text: 'Nenhum peixe é mamífero. Todo golfinho é mamífero. O que se pode concluir?',
      hint: 'Se um golfinho fosse peixe, ele seria mamífero?',
      steps: ['Todo golfinho é mamífero.', 'Nenhum mamífero é peixe, porque nenhum peixe é mamífero.', 'Logo, nenhum golfinho é peixe.'] },
    { id: 'maquinas', min: 5, max: 15, type: 'number', answer: 5, unit: 'minutos',
      text: '5 máquinas fazem 5 peças em 5 minutos. Quanto tempo 100 máquinas levam para fazer 100 peças?',
      hint: 'Quanto tempo uma máquina leva para fazer uma peça?',
      steps: ['Cada máquina faz 1 peça em 5 minutos.', '100 máquinas trabalhando juntas fazem 100 peças nos mesmos 5 minutos.'] },
    { id: 'taco-bola', min: 6, max: 16, type: 'number', answer: 5, unit: 'centavos',
      text: 'Um taco e uma bola custam R$ 1,10 juntos. O taco custa R$ 1,00 a mais que a bola. Quanto custa a bola, em centavos?',
      hint: 'Teste a primeira resposta que vem à cabeça.',
      steps: ['A resposta rápida, 10 centavos, faria o taco custar R$ 1,10 e o total, R$ 1,20.', 'Seja b o preço da bola em centavos: b + (b + 100) = 110.', '2b = 10, então a bola custa 5 centavos e o taco, R$ 1,05.'] },
    { id: 'lago', min: 6, max: 16, type: 'number', answer: 47, unit: 'dias',
      text: 'Uma mancha de plantas num lago dobra de tamanho todo dia. Em 48 dias cobre o lago inteiro. Em quantos dias cobria metade do lago?',
      hint: 'Pense de trás para a frente.',
      steps: ['Se ela dobra todo dia, um dia antes de cobrir tudo ela cobria a metade.', '48 − 1 = 47 dias.'] },
    { id: 'letras', min: 6, max: 16, type: 'choice', answer: 'U', options: ['T', 'U', 'V', 'S'],
      text: 'Qual letra continua a sequência: A, C, F, J, O, …?',
      hint: 'Troque cada letra pela sua posição no alfabeto.',
      steps: ['Posições no alfabeto: A = 1, C = 3, F = 6, J = 10, O = 15.', 'Os saltos são 2, 3, 4, 5; o próximo é 6.', '15 + 6 = 21, que é a letra U.'] },
    { id: 'olhe-e-diga', min: 8, max: 18, type: 'number', answer: 312211,
      text: 'Qual é o próximo número da sequência: 1, 11, 21, 1211, 111221, …?',
      hint: 'Leia cada número em voz alta, contando os algarismos iguais em sequência.',
      steps: ['Cada número descreve o anterior: "1" tem um 1, então vem 11; "11" tem dois 1, então vem 21.', '111221 tem três 1, dois 2 e um 1.', 'O próximo é 312211.'] },
    { id: 'silogismo-falso', min: 8, max: 18, type: 'choice', answer: 'Não, não dá para concluir',
      options: ['Sim, com certeza', 'Não, não dá para concluir', 'Não, nenhum poeta é astrônomo'],
      text: 'Todos os poetas são sonhadores. Alguns sonhadores são astrônomos. Dá para concluir que algum poeta é astrônomo?',
      hint: 'Os sonhadores que são astrônomos precisam ser poetas?',
      steps: ['Os poetas são uma parte dos sonhadores.', 'Os astrônomos podem estar em outra parte dos sonhadores, longe dos poetas.', 'As frases não garantem nem negam um poeta astrônomo: não dá para concluir.'] },
    { id: 'setes', min: 9, max: 19, type: 'number', answer: 20, unit: 'vezes',
      text: 'Escrevendo todos os números de 1 a 100, quantas vezes você escreve o algarismo 7?',
      hint: 'Conte as unidades e as dezenas separadamente.',
      steps: ['Como unidade: 7, 17, 27, …, 97 dão 10 vezes.', 'Como dezena: 70 a 79 dão mais 10 vezes.', 'O 77 tem os dois setes e já entrou nas duas contas. Total: 20.'] },
    { id: 'retrato', min: 10, max: 20, type: 'choice', answer: 'O filho dele',
      options: ['Ele mesmo', 'O filho dele', 'O pai dele', 'O sobrinho dele'],
      text: 'Um homem olha um retrato e diz: "Não tenho irmãos nem irmãs, mas o pai desse homem é filho do meu pai." Quem está no retrato?',
      hint: 'Sem irmãos, quem é "o filho do meu pai"?',
      steps: ['Sem irmãos, "o filho do meu pai" é ele mesmo.', 'Então a frase diz: "o pai desse homem sou eu".', 'O retrato é do filho dele.'] },
    { id: 'lobo-cabra-repolho', min: 10, max: 20, type: 'number', answer: 7, unit: 'travessias',
      text: 'Um barqueiro precisa levar um lobo, uma cabra e um repolho para o outro lado do rio. O barco leva ele e mais uma coisa. Sozinhos, o lobo come a cabra e a cabra come o repolho. Qual é o menor número de travessias, contando cada ida e cada volta?',
      hint: 'A cabra é o problema: ela não pode ficar sozinha com nenhum dos dois.',
      steps: ['1: leva a cabra. 2: volta sozinho.', '3: leva o lobo. 4: volta trazendo a cabra.', '5: leva o repolho. 6: volta sozinho.', '7: leva a cabra. São 7 travessias.'] },
    { id: 'caixas-rotulos', min: 10, max: 20, type: 'choice', answer: 'Da caixa "Mistas"',
      options: ['Da caixa "Maçãs"', 'Da caixa "Laranjas"', 'Da caixa "Mistas"', 'Não dá com uma fruta só'],
      text: 'Três caixas têm os rótulos "Maçãs", "Laranjas" e "Mistas", e todos os rótulos estão errados. Você pode tirar uma fruta de uma caixa, sem olhar dentro. De qual caixa tirar para acertar todos os rótulos?',
      hint: 'Que caixa, com certeza, não tem as duas frutas?',
      steps: ['A caixa "Mistas" está com o rótulo errado, então tem só um tipo de fruta.', 'Se sair uma maçã, ela é a caixa de maçãs.', 'A caixa "Laranjas" não pode ter laranjas nem só maçãs (já achadas): é a mista. A última é a de laranjas.'] },
    { id: 'cavaleiros-1', min: 10, max: 20, type: 'choice', answer: 'A é patife e B é cavaleiro',
      options: ['Os dois são cavaleiros', 'Os dois são patifes', 'A é patife e B é cavaleiro', 'A é cavaleiro e B é patife'],
      text: 'Numa ilha, cavaleiros sempre dizem a verdade e patifes sempre mentem. A diz: "Nós dois somos patifes." O que são A e B?',
      hint: 'Um cavaleiro poderia dizer essa frase?',
      steps: ['Se A fosse cavaleiro, a frase seria verdade e ele seria patife: contradição.', 'Então A é patife, e a frase dele é falsa.', 'Como não são os dois patifes, B é cavaleiro.'] },
    { id: 'wason', min: 12, max: 20, type: 'choice', answer: 'A e 7', options: ['A e 4', 'A e 7', 'Só A', 'A, 4 e 7'],
      text: 'Quatro cartas mostram A, K, 4 e 7. Cada carta tem uma letra de um lado e um número do outro. Regra: "se uma carta tem vogal de um lado, tem número par do outro". Quais cartas você precisa virar para testar a regra?',
      hint: 'Procure as cartas que poderiam quebrar a regra.',
      steps: ['O A precisa ser virado: se tiver número ímpar atrás, a regra cai.', 'O 7 também: se tiver vogal atrás, a regra cai.', 'O K não importa, e o 4 pode ter qualquer letra atrás sem quebrar a regra.'] },
    { id: 'jarras', min: 12, max: 20, type: 'number', answer: 6, unit: 'operações',
      text: 'Você tem uma jarra de 3 litros e uma de 5 litros, sem marcas, e uma torneira. Quantas operações, no mínimo, são precisas para ter exatamente 4 litros? Encher, esvaziar ou passar de uma jarra para a outra contam uma operação cada.',
      hint: 'Comece enchendo a jarra de 5.',
      steps: ['1: encha a de 5. 2: passe para a de 3 (sobram 2 na de 5).', '3: esvazie a de 3. 4: passe os 2 litros para a de 3.', '5: encha a de 5. 6: complete a de 3, que só aceita 1 litro.', 'Ficam 4 litros na jarra de 5, em 6 operações.'] },
    { id: 'ponteiros', min: 12, max: 20, type: 'number', answer: 11, unit: 'vezes',
      text: 'Do meio-dia à meia-noite, contando o meio-dia mas não a meia-noite, quantas vezes os ponteiros das horas e dos minutos ficam um sobre o outro?',
      hint: 'O ponteiro dos minutos precisa dar uma volta a mais para alcançar o das horas.',
      steps: ['O ponteiro dos minutos ganha 330° por hora sobre o das horas.', 'Ele alcança o das horas a cada 12/11 de hora, um pouco mais de 1h05.', 'Em 12 horas isso acontece 11 vezes.'] },
    { id: 'cavaleiros-2', min: 13, max: 20, type: 'choice', answer: 'A é cavaleiro e B é patife',
      options: ['Os dois são cavaleiros', 'Os dois são patifes', 'A é patife e B é cavaleiro', 'A é cavaleiro e B é patife'],
      text: 'Numa ilha, cavaleiros sempre dizem a verdade e patifes sempre mentem. A diz: "Pelo menos um de nós é patife." O que são A e B?',
      hint: 'Um patife poderia dizer essa frase?',
      steps: ['Se A fosse patife, a frase seria verdade, e patifes não dizem verdades: contradição.', 'Então A é cavaleiro e a frase é verdadeira.', 'Como A não é patife, B é.'] },
    { id: 'tres-mentirosos', min: 15, max: 20, type: 'choice', answer: 'Só B', options: ['Só A', 'Só B', 'Só C', 'A e C'],
      text: 'A diz: "B mente." B diz: "C mente." C diz: "A e B mentem." Cada um ou sempre mente ou sempre diz a verdade. Quem diz a verdade?',
      hint: 'Teste o que acontece se C disser a verdade.',
      steps: ['Se C dissesse a verdade, A mentiria, e então B diria a verdade: contradição com C.', 'Logo C mente, e B, que diz "C mente", diz a verdade.', 'A diz "B mente", o que é falso: A mente. Só B diz a verdade.'] }
];

const fixedToEntry = (item) => ({
    id: item.id, min: item.min, max: item.max,
    make(rng) {
        const { id: _id, min: _min, max: _max, options, ...rest } = item;
        return { ...rest, ...(options ? { options: shuffle(options, rng) } : {}) };
    }
});

export const PROBLEM_BANK = {
    math: MATH,
    logic: [...LOGIC_GEN, ...LOGIC_FIXED.map(fixedToEntry)]
};

export const PROBLEM_KINDS = Object.keys(PROBLEM_BANK);

const clampLevel = (level) => Math.max(1, Math.min(20, Math.round(Number(level) || 1)));

/** Entradas do banco que valem para a carga dada. */
export function eligible(kind, level) {
    const l = clampLevel(level);
    return (PROBLEM_BANK[kind] || []).filter(e => e.min <= l && l <= e.max);
}

/** Gera um problema a partir de uma entrada do banco. */
export function buildProblem(entry, kind, level, rng = Math.random) {
    return { id: entry.id, kind, ...entry.make(rng, clampLevel(level)) };
}

/**
 * Sorteia n problemas diferentes para a carga, evitando os vistos há pouco
 * (a lista `seen` traz ids, do mais antigo ao mais novo).
 */
export function pickProblems(kind, level, rng = Math.random, seen = [], n = 3) {
    const pool = shuffle(eligible(kind, level), rng);
    const fresh = pool.filter(e => !seen.includes(e.id));
    const stale = pool.filter(e => seen.includes(e.id)).sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id));
    return [...fresh, ...stale].slice(0, n).map(e => buildProblem(e, kind, level, rng));
}

/**
 * Lê a resposta digitada como número: aceita "1.024", "1 024", "5 cm" e "0,5".
 * Devolve null quando não há número.
 */
export function parseAnswer(text) {
    let s = String(text ?? '').trim().replace(/\s+/g, '');
    s = s.replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1');
    s = s.replace(',', '.');
    const m = s.match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : null;
}

/** Sorteio repetível a partir de um número (o mesmo problema do dia para todo mundo). */
export function seededRng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
