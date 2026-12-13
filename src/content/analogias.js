/**
 * Banco das Analogias. Cada item: A está para B assim como C está para ?
 * `rel` explica a relação depois da resposta. As erradas são do mesmo campo de C,
 * para que só a relação, e não o assunto, decida a resposta.
 * tier 1: relações do dia a dia; tier 2: função, parte e todo, autor e obra;
 * tier 3: vocabulário e relações abstratas.
 */
export const ANALOGIAS = [
    // tier 1
    { tier: 1, a: 'Gato', b: 'Miar', c: 'Cão', answer: 'Latir', wrongs: ['Correr', 'Morder', 'Abanar'], rel: 'o som que o animal faz' },
    { tier: 1, a: 'Olho', b: 'Ver', c: 'Ouvido', answer: 'Ouvir', wrongs: ['Falar', 'Cheirar', 'Orelha'], rel: 'o sentido de cada órgão' },
    { tier: 1, a: 'Dia', b: 'Noite', c: 'Quente', answer: 'Frio', wrongs: ['Morno', 'Sol', 'Verão'], rel: 'o oposto' },
    { tier: 1, a: 'Peixe', b: 'Nadar', c: 'Pássaro', answer: 'Voar', wrongs: ['Cantar', 'Ninho', 'Pena'], rel: 'como o animal se desloca' },
    { tier: 1, a: 'Lápis', b: 'Escrever', c: 'Tesoura', answer: 'Cortar', wrongs: ['Colar', 'Papel', 'Afiar'], rel: 'para que serve o objeto' },
    { tier: 1, a: 'Professor', b: 'Escola', c: 'Médico', answer: 'Hospital', wrongs: ['Remédio', 'Doença', 'Jaleco'], rel: 'onde a pessoa trabalha' },
    { tier: 1, a: 'Rápido', b: 'Devagar', c: 'Alto', answer: 'Baixo', wrongs: ['Grande', 'Forte', 'Longo'], rel: 'o oposto' },
    { tier: 1, a: 'Avião', b: 'Céu', c: 'Submarino', answer: 'Mar', wrongs: ['Porto', 'Areia', 'Barco'], rel: 'por onde o veículo anda' },
    { tier: 1, a: 'Abelha', b: 'Colmeia', c: 'Pássaro', answer: 'Ninho', wrongs: ['Árvore', 'Ovo', 'Gaiola'], rel: 'a casa que o animal constrói' },
    { tier: 1, a: 'Vaca', b: 'Bezerro', c: 'Cavalo', answer: 'Potro', wrongs: ['Égua', 'Pônei', 'Cela'], rel: 'o filhote' },
    { tier: 1, a: 'Chuva', b: 'Guarda-chuva', c: 'Sol', answer: 'Protetor solar', wrongs: ['Calor', 'Praia', 'Verão'], rel: 'o que protege de cada um' },
    { tier: 1, a: 'Uva', b: 'Vinho', c: 'Trigo', answer: 'Pão', wrongs: ['Campo', 'Grão', 'Moinho'], rel: 'o alimento feito a partir dele' },
    { tier: 1, a: 'Cheio', b: 'Vazio', c: 'Aberto', answer: 'Fechado', wrongs: ['Porta', 'Largo', 'Livre'], rel: 'o oposto' },
    { tier: 1, a: 'Pé', b: 'Sapato', c: 'Cabeça', answer: 'Chapéu', wrongs: ['Cabelo', 'Pescoço', 'Pente'], rel: 'o que se veste em cada parte' },
    { tier: 1, a: 'Semana', b: 'Dia', c: 'Ano', answer: 'Mês', wrongs: ['Década', 'Calendário', 'Século'], rel: 'a unidade logo abaixo que o divide' },
    // tier 2
    { tier: 2, a: 'Pintor', b: 'Pincel', c: 'Escultor', answer: 'Cinzel', wrongs: ['Estátua', 'Mármore', 'Museu'], rel: 'a ferramenta de trabalho' },
    { tier: 2, a: 'Pétala', b: 'Flor', c: 'Página', answer: 'Livro', wrongs: ['Folha', 'Letra', 'Leitor'], rel: 'a parte e o todo' },
    { tier: 2, a: 'Termômetro', b: 'Temperatura', c: 'Balança', answer: 'Peso', wrongs: ['Altura', 'Farmácia', 'Equilíbrio'], rel: 'o que o instrumento mede' },
    { tier: 2, a: 'Machado de Assis', b: 'Dom Casmurro', c: 'Guimarães Rosa', answer: 'Grande Sertão: Veredas', wrongs: ['O Cortiço', 'Vidas Secas', 'Macunaíma'], rel: 'o autor e a obra' },
    { tier: 2, a: 'Semente', b: 'Árvore', c: 'Lagarta', answer: 'Borboleta', wrongs: ['Folha', 'Casulo', 'Formiga'], rel: 'o que ela se torna' },
    { tier: 2, a: 'Sede', b: 'Beber', c: 'Cansaço', answer: 'Descansar', wrongs: ['Correr', 'Suar', 'Bocejar'], rel: 'o que resolve a necessidade' },
    { tier: 2, a: 'Capitão', b: 'Navio', c: 'Maestro', answer: 'Orquestra', wrongs: ['Batuta', 'Partitura', 'Teatro'], rel: 'quem conduz o quê' },
    { tier: 2, a: 'Mapa', b: 'Território', c: 'Partitura', answer: 'Música', wrongs: ['Papel', 'Maestro', 'Nota'], rel: 'a representação e o que ela representa' },
    { tier: 2, a: 'Grama', b: 'Quilo', c: 'Metro', answer: 'Quilômetro', wrongs: ['Centímetro', 'Litro', 'Régua'], rel: 'a unidade mil vezes maior' },
    { tier: 2, a: 'Juiz', b: 'Sentença', c: 'Médico', answer: 'Diagnóstico', wrongs: ['Consultório', 'Paciente', 'Estetoscópio'], rel: 'a decisão que o profissional dá' },
    { tier: 2, a: 'Lua', b: 'Terra', c: 'Terra', answer: 'Sol', wrongs: ['Lua', 'Marte', 'Galáxia'], rel: 'o astro em volta do qual gira' },
    { tier: 2, a: 'Tijolo', b: 'Muro', c: 'Palavra', answer: 'Frase', wrongs: ['Letra', 'Dicionário', 'Voz'], rel: 'a peça e o que se monta com ela' },
    { tier: 2, a: 'Fome', b: 'Saciedade', c: 'Dúvida', answer: 'Certeza', wrongs: ['Pergunta', 'Medo', 'Ideia'], rel: 'o estado que a encerra' },
    { tier: 2, a: 'Coração', b: 'Sangue', c: 'Bomba', answer: 'Água', wrongs: ['Cano', 'Motor', 'Poço'], rel: 'o que ele faz circular' },
    { tier: 2, a: 'Atleta', b: 'Treino', c: 'Músico', answer: 'Ensaio', wrongs: ['Palco', 'Plateia', 'Instrumento'], rel: 'como cada um se prepara' },
    // tier 3
    { tier: 3, a: 'Efêmero', b: 'Duradouro', c: 'Escasso', answer: 'Abundante', wrongs: ['Raro', 'Pouco', 'Caro'], rel: 'antônimos' },
    { tier: 3, a: 'Prólogo', b: 'Epílogo', c: 'Aurora', answer: 'Crepúsculo', wrongs: ['Alvorada', 'Meio-dia', 'Estrela'], rel: 'o começo e o fim' },
    { tier: 3, a: 'Covarde', b: 'Bravura', c: 'Ignorante', answer: 'Conhecimento', wrongs: ['Escola', 'Tolice', 'Estudo'], rel: 'a qualidade que falta a cada um' },
    { tier: 3, a: 'Ceticismo', b: 'Dúvida', c: 'Estoicismo', answer: 'Serenidade', wrongs: ['Prazer', 'Riqueza', 'Platão'], rel: 'a atitude central de cada escola' },
    { tier: 3, a: 'Sócrates', b: 'Platão', c: 'Platão', answer: 'Aristóteles', wrongs: ['Sócrates', 'Pitágoras', 'Homero'], rel: 'mestre e discípulo' },
    { tier: 3, a: 'Premissa', b: 'Conclusão', c: 'Causa', answer: 'Efeito', wrongs: ['Motivo', 'Razão', 'Origem'], rel: 'o que vem antes e o que decorre dele' },
    { tier: 3, a: 'Prolixo', b: 'Conciso', c: 'Opaco', answer: 'Transparente', wrongs: ['Escuro', 'Fosco', 'Denso'], rel: 'antônimos' },
    { tier: 3, a: 'Microscópio', b: 'Minúsculo', c: 'Telescópio', answer: 'Distante', wrongs: ['Enorme', 'Lente', 'Estrela'], rel: 'o que o instrumento permite enxergar' },
    { tier: 3, a: 'Quadrado', b: 'Cubo', c: 'Círculo', answer: 'Esfera', wrongs: ['Cone', 'Anel', 'Disco'], rel: 'a mesma figura em três dimensões' },
    { tier: 3, a: '3', b: '9', c: '5', answer: '25', wrongs: ['15', '10', '125'], rel: 'o quadrado do número' },
    { tier: 3, a: 'Oriente', b: 'Ocidente', c: 'Zênite', answer: 'Nadir', wrongs: ['Horizonte', 'Norte', 'Céu'], rel: 'pontos opostos' },
    { tier: 3, a: 'Sinfonia', b: 'Compositor', c: 'Teorema', answer: 'Matemático', wrongs: ['Prova', 'Número', 'Professor'], rel: 'a obra e quem a cria' },
    { tier: 3, a: 'Ócio', b: 'Labor', c: 'Silêncio', answer: 'Ruído', wrongs: ['Calma', 'Pausa', 'Paz'], rel: 'antônimos' },
    { tier: 3, a: 'Germinar', b: 'Semente', c: 'Eclodir', answer: 'Ovo', wrongs: ['Pássaro', 'Ninho', 'Flor'], rel: 'o que faz isso ao nascer' },
    { tier: 3, a: 'Lacônico', b: 'Palavras', c: 'Frugal', answer: 'Comida', wrongs: ['Dinheiro', 'Sono', 'Fruta'], rel: 'aquilo de que cada um usa pouco' }
];

export function analogiaTier(level) {
    const l = Math.max(1, Math.min(20, Math.round(Number(level) || 1)));
    return l <= 6 ? 1 : l <= 13 ? 2 : 3;
}
