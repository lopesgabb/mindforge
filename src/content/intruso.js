/**
 * Banco do Intruso: grupos de palavras e números com uma regra comum.
 * tier 1: categorias do dia a dia; tier 2: categorias que pedem conhecimento;
 * tier 3: regras abstratas (números, sons, letras).
 * Cada intruso traz o porquê, mostrado depois da resposta.
 */
export const INTRUSO = [
    // tier 1
    { tier: 1, rule: 'são frutas', members: ['maçã', 'pera', 'uva', 'banana', 'manga', 'laranja', 'kiwi'], intruders: [{ word: 'cenoura', why: 'é uma raiz, não uma fruta' }, { word: 'alface', why: 'é uma folha, não uma fruta' }] },
    { tier: 1, rule: 'são cores', members: ['azul', 'verde', 'vermelho', 'amarelo', 'roxo', 'laranja', 'cinza'], intruders: [{ word: 'janela', why: 'é um objeto, não uma cor' }, { word: 'veludo', why: 'é um tecido, não uma cor' }] },
    { tier: 1, rule: 'são meses', members: ['março', 'abril', 'junho', 'agosto', 'outubro', 'maio'], intruders: [{ word: 'segunda', why: 'é um dia da semana' }, { word: 'verão', why: 'é uma estação do ano' }] },
    { tier: 1, rule: 'são instrumentos musicais', members: ['violão', 'piano', 'flauta', 'tambor', 'harpa', 'trompete'], intruders: [{ word: 'martelo', why: 'é uma ferramenta' }, { word: 'microfone', why: 'capta o som, mas não é instrumento' }] },
    { tier: 1, rule: 'são móveis', members: ['mesa', 'cadeira', 'sofá', 'armário', 'estante', 'cômoda'], intruders: [{ word: 'sapato', why: 'é uma peça de roupa' }, { word: 'tapete', why: 'cobre o chão, não é móvel' }] },
    { tier: 1, rule: 'são profissões', members: ['médico', 'professor', 'pedreiro', 'piloto', 'padeiro', 'advogado'], intruders: [{ word: 'hospital', why: 'é um lugar, não uma profissão' }, { word: 'diploma', why: 'é um documento' }] },
    { tier: 1, rule: 'são partes do corpo', members: ['braço', 'joelho', 'ombro', 'cotovelo', 'tornozelo', 'pescoço'], intruders: [{ word: 'camisa', why: 'é roupa' }, { word: 'luva', why: 'é roupa' }] },

    // tier 2
    { tier: 2, rule: 'são mamíferos', members: ['baleia', 'morcego', 'golfinho', 'cavalo', 'ornitorrinco', 'foca'], intruders: [{ word: 'tubarão', why: 'é um peixe' }, { word: 'pinguim', why: 'é uma ave' }] },
    { tier: 2, rule: 'são planetas', members: ['Marte', 'Vênus', 'Júpiter', 'Saturno', 'Mercúrio', 'Netuno'], intruders: [{ word: 'Lua', why: 'é um satélite da Terra' }, { word: 'Sol', why: 'é uma estrela' }] },
    { tier: 2, rule: 'são instrumentos de corda', members: ['violino', 'harpa', 'violão', 'violoncelo', 'contrabaixo', 'bandolim'], intruders: [{ word: 'flauta', why: 'é de sopro' }, { word: 'trompete', why: 'é de sopro' }] },
    { tier: 2, rule: 'são filósofos gregos', members: ['Platão', 'Aristóteles', 'Sócrates', 'Epicuro', 'Heráclito', 'Pitágoras'], intruders: [{ word: 'Sêneca', why: 'era romano' }, { word: 'Descartes', why: 'era francês' }] },
    { tier: 2, rule: 'são capitais de países', members: ['Lisboa', 'Madri', 'Roma', 'Paris', 'Berlim', 'Atenas'], intruders: [{ word: 'Barcelona', why: 'não é a capital da Espanha' }, { word: 'Milão', why: 'não é a capital da Itália' }] },
    { tier: 2, rule: 'são aves', members: ['pinguim', 'avestruz', 'ema', 'galinha', 'coruja', 'beija-flor'], intruders: [{ word: 'morcego', why: 'voa, mas é um mamífero' }] },
    { tier: 2, rule: 'são rios', members: ['Amazonas', 'Nilo', 'Danúbio', 'Tâmisa', 'São Francisco', 'Reno'], intruders: [{ word: 'Titicaca', why: 'é um lago' }, { word: 'Atlântico', why: 'é um oceano' }] },
    { tier: 2, rule: 'são números pares', members: ['14', '28', '36', '52', '70', '96'], intruders: [{ word: '45', why: 'é ímpar' }, { word: '63', why: 'é ímpar' }] },

    // tier 3
    { tier: 3, rule: 'são números primos', members: ['7', '11', '13', '17', '19', '23', '29', '31'], intruders: [{ word: '21', why: 'é 3 × 7' }, { word: '27', why: 'é 3 × 9' }, { word: '51', why: 'é 3 × 17' }, { word: '57', why: 'é 3 × 19' }] },
    { tier: 3, rule: 'são quadrados perfeitos', members: ['16', '25', '36', '49', '64', '81', '100'], intruders: [{ word: '50', why: 'não é o quadrado de um número inteiro' }, { word: '72', why: 'não é o quadrado de um número inteiro' }] },
    { tier: 3, rule: 'são múltiplos de 7', members: ['14', '21', '35', '42', '56', '63'], intruders: [{ word: '48', why: 'não é divisível por 7' }, { word: '54', why: 'não é divisível por 7' }] },
    { tier: 3, rule: 'são palíndromos (iguais de trás para frente)', members: ['arara', 'radar', 'ovo', 'osso', 'reviver', 'salas'], intruders: [{ word: 'sopa', why: 'de trás para frente vira "apos"' }, { word: 'mesa', why: 'de trás para frente vira "asem"' }] },
    { tier: 3, rule: 'usam as mesmas letras de ROMA', members: ['ROMA', 'MORA', 'RAMO', 'ARMO', 'AMOR'], intruders: [{ word: 'AMAR', why: 'tem dois A e nenhum O' }, { word: 'RIMA', why: 'troca o O por I' }] },
    { tier: 3, rule: 'são proparoxítonas (acento na antepenúltima sílaba)', members: ['música', 'lâmpada', 'sábado', 'pássaro', 'médico', 'árvore'], intruders: [{ word: 'caneta', why: 'é paroxítona' }, { word: 'café', why: 'é oxítona' }] },
    { tier: 3, rule: 'têm algarismos que somam 9', members: ['18', '27', '36', '45', '63', '72', '81'], intruders: [{ word: '38', why: '3 + 8 dá 11' }, { word: '56', why: '5 + 6 dá 11' }] },
    { tier: 3, rule: 'são potências de 2', members: ['2', '8', '16', '32', '64', '128'], intruders: [{ word: '48', why: 'é 16 × 3' }, { word: '96', why: 'é 32 × 3' }] }
];

export function intrusoTier(level) {
    const l = Math.max(1, Math.min(20, Math.round(Number(level) || 1)));
    return l <= 6 ? 1 : l <= 13 ? 2 : 3;
}
