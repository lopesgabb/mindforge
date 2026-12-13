/**
 * Banco local em IndexedDB puro, no lugar do Dexie (que pesava ~30 KB comprimidos).
 * Usa o mesmo banco que o Dexie criava ('MindForgeDB', versão 1 do Dexie = 10 no
 * IndexedDB, mesmas tabelas e índices), então o progresso de quem já usa o app continua.
 * Imita só a parte da API do Dexie que o storage.js usa, igual ao banco em memória.
 */
const NAME = 'MindForgeDB';
const VERSION = 10;
const SCHEMA = {
    keyval: { keyPath: 'key' },
    scores: { keyPath: 'id', autoIncrement: true, indexes: ['exerciseId', 'date'] },
    daily: { keyPath: 'dateStr' }
};

const req = (r) => new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
});

class IdbTable {
    constructor(db, name) {
        this.db = db;
        this.name = name;
    }

    async run(mode, fn) {
        const conn = await this.db.connection();
        return new Promise((resolve, reject) => {
            const tx = conn.transaction(this.name, mode);
            const store = tx.objectStore(this.name);
            let result;
            Promise.resolve(fn(store)).then(r => { result = r; }, reject);
            tx.oncomplete = () => resolve(result);
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error || new Error('Transação cancelada'));
        });
    }

    get(key) { return this.run('readonly', s => req(s.get(key))); }
    put(item) { return this.run('readwrite', s => req(s.put(item))); }
    add(item) { return this.run('readwrite', s => req(s.add(item))); }
    bulkPut(items) { return this.run('readwrite', s => Promise.all(items.map(i => req(s.put(i))))); }
    bulkAdd(items) { return this.run('readwrite', s => Promise.all(items.map(i => req(s.add(i))))); }
    bulkDelete(keys) { return this.run('readwrite', s => Promise.all(keys.map(k => req(s.delete(k))))); }
    toArray() { return this.run('readonly', s => req(s.getAll())); }
    clear() { return this.run('readwrite', s => req(s.clear())); }

    where(index) {
        return {
            equals: (value) => {
                const all = () => this.run('readonly', s => req(s.index(index).getAll(IDBKeyRange.only(value))));
                return {
                    toArray: all,
                    count: () => this.run('readonly', s => req(s.index(index).count(IDBKeyRange.only(value)))),
                    sortBy: async (key) => (await all()).sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0))
                };
            }
        };
    }
}

export function createIdbDb() {
    let conn = null;
    const db = {
        memoryOnly: false,
        async connection() {
            if (conn) return conn;
            const open = indexedDB.open(NAME, VERSION);
            open.onupgradeneeded = () => {
                const d = open.result;
                for (const [name, spec] of Object.entries(SCHEMA)) {
                    if (d.objectStoreNames.contains(name)) continue;
                    const store = d.createObjectStore(name, { keyPath: spec.keyPath, autoIncrement: !!spec.autoIncrement });
                    (spec.indexes || []).forEach(i => store.createIndex(i, i));
                }
            };
            conn = await req(open);
            // Outra aba atualizou o banco: fecha esta conexão e abre de novo no próximo uso.
            conn.onversionchange = () => { conn.close(); conn = null; };
            return conn;
        },
        async open() { await db.connection(); },
        async delete() {
            if (conn) { conn.close(); conn = null; }
            await req(indexedDB.deleteDatabase(NAME));
        }
    };
    for (const name of Object.keys(SCHEMA)) db[name] = new IdbTable(db, name);
    return db;
}
