/**
 * Gera um subconjunto das fontes Phosphor com só os ícones que o app usa.
 *
 * Antes: as 3 fontes inteiras (regular, bold, fill) iam no pacote, ~430 KB em woff2
 * mais ~190 KB de CSS, para cerca de 55 ícones. Depois: alguns KB.
 *
 * Uso: npm run icons   (precisa de Python com fonttools e brotli: pip install fonttools brotli)
 * Rode de novo sempre que usar um ícone novo. O teste src/styles/icons.test.js avisa se faltar algum.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const phosphor = join(root, 'node_modules/@phosphor-icons/web/src');
const outDir = join(root, 'src/styles/icons');

export const WEIGHTS = {
    ph: { dir: 'regular', file: 'Phosphor', family: 'Phosphor' },
    'ph-bold': { dir: 'bold', file: 'Phosphor-Bold', family: 'Phosphor-Bold' },
    'ph-fill': { dir: 'fill', file: 'Phosphor-Fill', family: 'Phosphor-Fill' }
};

function walk(dir, files = []) {
    for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p, files);
        else if (/\.(js|html)$/.test(name) && !name.endsWith('.test.js')) files.push(p);
    }
    return files;
}

/** Ícones usados no código, por peso: { ph: Set, 'ph-bold': Set, 'ph-fill': Set } */
export function findUsedIcons() {
    const used = { ph: new Set(), 'ph-bold': new Set(), 'ph-fill': new Set() };
    const files = [...walk(join(root, 'src')), join(root, 'index.html')];
    const re = /\b(ph(?:-bold|-fill)?) ph-([a-z0-9-]+)/g;
    for (const file of files) {
        for (const [, weight, name] of readFileSync(file, 'utf8').matchAll(re)) used[weight].add(name);
    }
    return used;
}

function codepoints(weight) {
    const css = readFileSync(join(phosphor, WEIGHTS[weight].dir, 'style.css'), 'utf8');
    const map = new Map();
    const re = /\.ph(?:-bold|-fill)?\.ph-([a-z0-9-]+):before\s*{\s*content:\s*"\\([0-9a-f]+)"/g;
    for (const [, name, hex] of css.matchAll(re)) map.set(name, hex);
    return map;
}

function main() {
    mkdirSync(outDir, { recursive: true });
    const used = findUsedIcons();
    let css = `/* Gerado por scripts/build-icons.mjs. Não edite à mão: rode "npm run icons". */\n`;

    for (const [weight, meta] of Object.entries(WEIGHTS)) {
        const names = [...used[weight]].sort();
        if (names.length === 0) continue;
        const map = codepoints(weight);
        const missing = names.filter(n => !map.has(n));
        if (missing.length) throw new Error(`Ícones inexistentes em ${weight}: ${missing.join(', ')}`);

        const unicodes = names.map(n => `U+${map.get(n)}`).join(',');
        const out = join(outDir, `${meta.file}.woff2`);
        execFileSync('pyftsubset', [
            join(phosphor, meta.dir, `${meta.file}.ttf`),
            `--unicodes=${unicodes}`,
            '--flavor=woff2',
            '--no-hinting',
            '--layout-features=',
            `--output-file=${out}`
        ], { stdio: 'inherit' });

        css += `
@font-face {
  font-family: "${meta.family}";
  src: url("./icons/${meta.file}.woff2") format("woff2");
  font-weight: normal;
  font-style: normal;
  font-display: block;
}
.${weight} {
  font-family: "${meta.family}" !important;
  speak: never;
  font-style: normal;
  font-weight: normal;
  font-variant: normal;
  text-transform: none;
  line-height: 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
${names.map(n => `.${weight}.ph-${n}:before { content: "\\${map.get(n)}"; }`).join('\n')}
`;
    }

    writeFileSync(join(root, 'src/styles/icons.css'), css);
    console.log('Ícones:', Object.entries(used).map(([w, s]) => `${w}=${s.size}`).join(' '));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
