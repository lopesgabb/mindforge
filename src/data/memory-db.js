/**
 * Banco só em memória, usado quando o navegador não deixa abrir o IndexedDB
 * (alguns modos privados, navegadores com dados de sites bloqueados, prévias em sandbox).
 * Imita apenas a parte da API do Dexie que o storage.js usa. O progresso some ao fechar a aba.
 */

const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

class MemoryTable {
    constructor(primKey, autoIncrement = false) {
        this.primKey = primKey;
        this.autoIncrement = autoIncrement;
        this.rows = new Map();
        this.nextId = 1;
    }

    keyOf(item) {
        if (this.autoIncrement && item[this.primKey] === undefined) {
            item[this.primKey] = this.nextId++;
        } else if (this.autoIncrement && Number.isInteger(item[this.primKey])) {
            this.nextId = Math.max(this.nextId, item[this.primKey] + 1);
        }
        return item[this.primKey];
    }

    async get(key) { return clone(this.rows.get(key)); }
    async put(item) { const row = clone(item); const key = this.keyOf(row); this.rows.set(key, row); return key; }
    async add(item) {
        const row = clone(item);
        const key = this.keyOf(row);
        if (this.rows.has(key)) throw new Error('Chave repetida');
        this.rows.set(key, row);
        return key;
    }
    async bulkPut(items) { for (const item of items) await this.put(item); }
    async bulkAdd(items) { for (const item of items) await this.add(item); }
    async bulkDelete(keys) { keys.forEach(key => this.rows.delete(key)); }
    async toArray() { return [...this.rows.values()].map(clone); }
    async clear() { this.rows.clear(); this.nextId = 1; }

    where(field) {
        return {
            equals: (value) => {
                const matches = () => [...this.rows.values()].filter(row => row[field] === value).map(clone);
                return {
                    toArray: async () => matches(),
                    count: async () => matches().length,
                    sortBy: async (key) => matches().sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0))
                };
            }
        };
    }
}

export function createMemoryDb() {
    const tables = {
        keyval: new MemoryTable('key'),
        scores: new MemoryTable('id', true),
        daily: new MemoryTable('dateStr')
    };
    return {
        ...tables,
        memoryOnly: true,
        async open() {},
        async delete() { await Promise.all(Object.values(tables).map(t => t.clear())); }
    };
}
