/** Números romanos para a numeração clássica da interface (1 a 3999). */
const TABLE = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
];

export function toRoman(value) {
    let n = Math.floor(Number(value));
    if (!Number.isFinite(n) || n <= 0 || n >= 4000) return String(value ?? '');
    let out = '';
    for (const [amount, symbol] of TABLE) {
        while (n >= amount) { out += symbol; n -= amount; }
    }
    return out;
}
