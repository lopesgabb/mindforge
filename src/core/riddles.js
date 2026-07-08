/**
 * MindForge — Daily Riddles (Enigmas Diários)
 * A selection of challenging logical riddles requiring written text answers.
 */

export const RIDDLES = [
    {
        question: "Fui ao mato buscar, não achei e vim com ele. Se o tivesse achado, teria-o deixado lá. O que sou?",
        answers: ["espinho", "um espinho", "o espinho", "carrapato", "um carrapato", "o carrapato"],
        explanation: "Trata-se de um espinho ou carrapato que entra na pele ou roupa sem percebermos. Se o tivéssemos achado na pele, o teríamos deixado no mato."
    },
    {
        question: "Quem o faz, vende-o. Quem o compra, não o usa. Quem o usa, não o conhece. O que é?",
        answers: [
            "caixao", "um caixao", "o caixao", "caixão", "um caixão", "o caixão",
            "ataude", "um ataude", "o ataude", "urna funeraria", "urna funerária", "a urna funerária", "tumulo", "túmulo"
        ],
        explanation: "O caixão é fabricado pelo carpinteiro, comprado por parentes e usado pelo falecido, que já não tem consciência disso."
    },
    {
        question: "Sou o que sou, mas se você disser o que sou, já não sou o que sou. O que sou?",
        answers: ["silencio", "o silencio", "silêncio", "o silêncio"],
        explanation: "O silêncio deixa de existir no exato momento em que você pronuncia seu nome."
    },
    {
        question: "O que pode ser quebrado sem que ninguém precise tocá-lo, derrubá-lo ou arremessá-lo?",
        answers: [
            "promessa", "uma promessa", "a promessa", "segredo", "um segredo", "o segredo",
            "silencio", "o silencio", "silêncio", "o silêncio", "juramento", "um juramento", "o juramento",
            "confianca", "confiança", "a confiança"
        ],
        explanation: "Promessas, segredos, juramentos, a confiança e o silêncio podem ser quebrados de maneira puramente abstrata."
    },
    {
        question: "Quanto mais de mim você tem, menos você consegue ver. O que sou?",
        answers: [
            "escuridao", "escuridão", "a escuridao", "a escuridão", "trevas", "as trevas",
            "nevoa", "a nevoa", "névoa", "a névoa", "neblina", "a neblina", "escuridade"
        ],
        explanation: "A escuridão ou uma névoa densa limita e reduz o seu campo de visão à medida que aumenta."
    },
    {
        question: "O que tem asa e bico, mas não voa, não canta e não come, e vive cheio de líquido quente?",
        answers: ["bule", "um bule", "o bule", "bule de cha", "bule de chá", "bule de cafe", "bule de café"],
        explanation: "O bule de chá/café possui bico e alça (asa), e é preenchido com líquido quente."
    },
    {
        question: "O que corre a casa inteira durante o dia e dorme em pé num canto à noite?",
        answers: ["vassoura", "a vassoura", "uma vassoura"],
        explanation: "A vassoura percorre toda a casa para varrer durante o dia, e é guardada em pé em algum canto à noite."
    },
    {
        question: "Tenho cidades, mas não casas. Tenho florestas, mas não árvores. Tenho rios e mares, mas não peixes. O que sou?",
        answers: ["mapa", "um mapa", "o mapa", "globo", "globo terrestre", "o globo terrestre"],
        explanation: "Um mapa ou globo terrestre representa graficamente esses locais sem possuir os elementos físicos ou seres vivos."
    },
    {
        question: "O que está sempre à nossa frente, mas é completamente invisível e não pode ser tocado?",
        answers: ["futuro", "o futuro", "amanha", "o amanha", "amanhã", "o amanhã"],
        explanation: "O futuro está sempre à nossa frente na linha do tempo, mas permanece invisível e intangível no presente."
    },
    {
        question: "O que é que tem dentes mas nunca come, e tem barba mas não se barbeia?",
        answers: ["milho", "o milho", "espiga de milho", "a espiga de milho", "espiga", "alho", "o alho", "cabeça de alho"],
        explanation: "A espiga de milho possui cabelos/barbas e grãos (dentes), e a cabeça de alho é composta de dentes de alho."
    },
    {
        question: "O que é que entra na água e não se molha, entra no fogo e não se queima?",
        answers: ["sombra", "a sombra", "reflexo", "o reflexo"],
        explanation: "A sombra ou o reflexo de um objeto projetado na água ou no fogo não sofre qualquer alteração física do meio."
    },
    {
        question: "Se você cortar minha cabeça, eu choro. Se você cortar meu coração, eu continuo vivendo. Se você me queimar, eu ilumino. O que sou?",
        answers: ["vela", "uma vela", "a vela"],
        explanation: "A vela derrete e 'chora' cera líquida pelo pavio ('cabeça'), continua funcionando se o meio da cera for alterado, e ilumina ao queimar."
    }
];

/**
 * Normalizes text to facilitate comparison (removes accents, punctuation, multiple spaces, converts to lowercase)
 */
export function normalizeText(text) {
    if (typeof text !== 'string') return '';
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, "") // remove punctuation
        .replace(/\s+/g, " ") // normalize spacing
        .trim();
}

/**
 * Get deterministic riddle for today
 */
export function getTodayRiddle() {
    const today = new Date();
    // Use year, month, day to build a simple seed
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    return RIDDLES[seed % RIDDLES.length];
}
