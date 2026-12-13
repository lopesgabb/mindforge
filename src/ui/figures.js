/**
 * Figuras do Mentis: formas geométricas em traço de tinta, no lugar dos emojis.
 * São os estímulos clássicos de testes visuais (forma × preenchimento), legíveis
 * no fundo de pedra e iguais em qualquer aparelho.
 *
 * figure('triangle', 'solid') devolve um <svg> que herda a cor do texto (currentColor).
 */

export const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'cross', 'star', 'arch'];
export const FILLS = ['solid', 'outline', 'half'];

const NAMES = {
    circle: 'círculo', square: 'quadrado', triangle: 'triângulo', diamond: 'losango',
    hexagon: 'hexágono', cross: 'cruz', star: 'estrela', arch: 'arco'
};
const FILL_NAMES = { solid: 'cheio', outline: 'vazado', half: 'meio cheio' };

function polygon(points) {
    return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

function regular(sides, radius, offset = -Math.PI / 2) {
    return Array.from({ length: sides }, (_, i) => {
        const a = offset + (i * 2 * Math.PI) / sides;
        return [50 + radius * Math.cos(a), 50 + radius * Math.sin(a)];
    });
}

function starPoints() {
    return Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 === 0 ? 40 : 17;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        return [50 + r * Math.cos(a), 52 + r * Math.sin(a)];
    });
}

/** Contorno de cada forma num quadro de 100 × 100. */
const OUTLINES = {
    circle: '<circle cx="50" cy="50" r="36"/>',
    square: '<rect x="16" y="16" width="68" height="68"/>',
    triangle: `<polygon points="${polygon([[50, 12], [88, 82], [12, 82]])}"/>`,
    diamond: `<polygon points="${polygon([[50, 10], [88, 50], [50, 90], [12, 50]])}"/>`,
    hexagon: `<polygon points="${polygon(regular(6, 38, 0))}"/>`,
    cross: `<polygon points="${polygon([[38, 12], [62, 12], [62, 38], [88, 38], [88, 62], [62, 62], [62, 88], [38, 88], [38, 62], [12, 62], [12, 38], [38, 38]])}"/>`,
    star: `<polygon points="${polygon(starPoints())}"/>`,
    arch: '<path d="M18 86 V48 A32 32 0 0 1 82 48 V86 Z"/>'
};

let uid = 0;

/**
 * @param {string} shape uma de SHAPES
 * @param {string} fill 'solid' | 'outline' | 'half'
 * @param {{ size?: number, rotate?: number, label?: boolean }} [opts]
 */
export function figure(shape, fill = 'solid', opts = {}) {
    const outline = OUTLINES[shape] || OUTLINES.circle;
    const size = opts.size || 56;
    const rotate = opts.rotate ? ` transform="rotate(${opts.rotate} 50 50)"` : '';
    const label = `${NAMES[shape] || shape} ${FILL_NAMES[fill] || ''}`.trim();
    let body;
    if (fill === 'solid') {
        body = `<g fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"${rotate}>${outline}</g>`;
    } else if (fill === 'half') {
        const id = `fig-half-${++uid}`;
        body = `<defs><clipPath id="${id}"><rect x="0" y="50" width="100" height="50"/></clipPath></defs>
            <g${rotate}><g fill="currentColor" clip-path="url(#${id})">${outline}</g>
            <g fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round">${outline}</g></g>`;
    } else {
        body = `<g fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"${rotate}>${outline}</g>`;
    }
    const a11y = opts.label === false ? 'aria-hidden="true"' : `role="img" aria-label="${label}"`;
    return `<svg class="figure" width="${size}" height="${size}" viewBox="0 0 100 100" ${a11y}>${body}</svg>`;
}

/** Todas as combinações forma × preenchimento, como chaves 'shape:fill'. */
export function allFigureKeys() {
    return SHAPES.flatMap(shape => FILLS.map(fill => `${shape}:${fill}`));
}

/** Monta a figura a partir de uma chave 'shape:fill'. */
export function figureFromKey(key, opts) {
    const [shape, fill] = String(key).split(':');
    return figure(shape, fill, opts);
}

export function figureName(key) {
    const [shape, fill] = String(key).split(':');
    return `${NAMES[shape] || shape} ${FILL_NAMES[fill] || ''}`.trim();
}

/** Um item { shape, fill, rot, count } desenhado como 1 a 5 figuras juntas. */
export function figureGroup(item, { size } = {}) {
    const count = item.count || 1;
    const s = size || (count > 2 ? 22 : count === 2 ? 26 : 32);
    return Array.from({ length: count }, () =>
        figure(item.shape, item.fill, { size: s, rotate: (item.rot || 0) % 360, label: false })).join('');
}
