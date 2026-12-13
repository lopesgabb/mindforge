/**
 * Frases de pensadores antigos (obras em domínio público; traduções livres nossas).
 * Uma por dia, sempre a mesma no mesmo dia.
 */
export const QUOTES = [
    { text: 'Uma vida sem exame não vale a pena ser vivida.', author: 'Sócrates, segundo Platão' },
    { text: 'Somos o que fazemos repetidamente.', author: 'Ideia de Aristóteles, Ética a Nicômaco' },
    { text: 'O espírito não é um vaso a ser enchido, mas um fogo a ser aceso.', author: 'Plutarco' },
    { text: 'Nenhum vento é favorável para quem não sabe aonde vai.', author: 'Sêneca' },
    { text: 'A alma se tinge da cor dos seus pensamentos.', author: 'Marco Aurélio' },
    { text: 'Ninguém entra duas vezes no mesmo rio.', author: 'Heráclito' },
    { text: 'Não é o que acontece, mas como reages, que importa.', author: 'Epicteto' },
    { text: 'O começo é mais da metade do todo.', author: 'Aristóteles, Ética a Nicômaco' },
    { text: 'Aprender é lembrar.', author: 'Platão, Mênon' },
    { text: 'Enquanto ensinamos, aprendemos.', author: 'Sêneca' },
    { text: 'A dificuldade mostra quem somos.', author: 'Epicteto' },
    { text: 'O tempo descobre a verdade.', author: 'Sêneca' }
];

export function quoteForDate(dateString) {
    let hash = 0;
    for (const ch of String(dateString)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return QUOTES[hash % QUOTES.length];
}
