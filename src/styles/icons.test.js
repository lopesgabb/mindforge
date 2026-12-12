import { readFileSync } from 'node:fs';
import { test, expect } from 'vitest';
import { findUsedIcons } from '../../scripts/build-icons.mjs';

test('todo ícone usado no código existe no subconjunto gerado (rode "npm run icons" se falhar)', () => {
    const css = readFileSync(new URL('./icons.css', import.meta.url), 'utf8');
    const missing = [];
    for (const [weight, names] of Object.entries(findUsedIcons())) {
        for (const name of names) {
            if (!css.includes(`.${weight}.ph-${name}:before`)) missing.push(`${weight} ph-${name}`);
        }
    }
    expect(missing).toEqual([]);
});
