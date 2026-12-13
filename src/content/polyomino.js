/**
 * Peças de quadradinhos (poliominós) assimétricas, para a Rotação Mental.
 * "Quiral" quer dizer que a peça espelhada não pode ser obtida girando a original,
 * então a pergunta "igual ou espelhada?" sempre tem uma só resposta.
 */
const norm = (cells) => {
    const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1]));
    return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
const key = (cells) => norm(cells).map(c => c.join(',')).join(';');
const rot90 = (cells) => cells.map(([x, y]) => [y, -x]);
export const mirror = (cells) => cells.map(([x, y]) => [-x, y]);

function rotations(cells) {
    const out = [cells];
    for (let i = 0; i < 3; i++) out.push(rot90(out[out.length - 1]));
    return out;
}

export function isChiral(cells) {
    const m = key(mirror(cells));
    return !rotations(cells).some(r => key(r) === m);
}

export function randomPolyomino(n, rng = Math.random) {
    for (let tries = 0; tries < 200; tries++) {
        const cells = [[0, 0]];
        const has = (x, y) => cells.some(c => c[0] === x && c[1] === y);
        while (cells.length < n) {
            const [x, y] = cells[Math.floor(rng() * cells.length)];
            const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rng() * 4)];
            if (!has(x + dx, y + dy)) cells.push([x + dx, y + dy]);
        }
        const w = Math.max(...cells.map(c => c[0])) - Math.min(...cells.map(c => c[0]));
        const h = Math.max(...cells.map(c => c[1])) - Math.min(...cells.map(c => c[1]));
        // Evita peças em linha reta (difíceis de distinguir) e simétricas.
        if (w > 0 && h > 0 && isChiral(cells)) return norm(cells);
    }
    return [[0, 0], [1, 0], [2, 0], [2, 1], [0, 1], [0, 2]].slice(0, n); // reserva
}

/** SVG da peça girada `angle` graus em volta do centro de massa. */
export function polyominoSVG(cells, angle = 0, size = 140) {
    const u = 20;
    const cx = cells.reduce((s, c) => s + c[0], 0) / cells.length + 0.5;
    const cy = cells.reduce((s, c) => s + c[1], 0) / cells.length + 0.5;
    const rects = cells.map(([x, y]) =>
        `<rect x="${(x - cx) * u + 1}" y="${(y - cy) * u + 1}" width="${u - 2}" height="${u - 2}"/>`).join('');
    return `<svg class="poly" viewBox="-70 -70 140 140" width="${size}" height="${size}" aria-hidden="true">
        <g transform="rotate(${angle})" fill="currentColor">${rects}</g></svg>`;
}
